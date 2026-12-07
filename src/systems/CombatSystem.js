/**
 * Hệ thống Chiến đấu (CombatSystem): Đạn bay (Swept Collision), vùng nổ (Recast E2),
 * tia laser, boomerang, WindWall, Zed Shadow, Ahri Orb, Vel'Koz Q split & Zero-GC.
 */

import { ObjectPool } from '../core/ObjectPool.js';
import { BoomerangProjectile, GroundZone, HomingBolt, LaserBeam, LinearProjectile } from '../entities/Projectile.js';
import { CollisionSystem } from './CollisionSystem.js';
import { CombatResolver } from './CombatResolver.js';
import { SkillCastSystem } from './SkillCastSystem.js';
import { SpecialSkillSystem } from './SpecialSkillSystem.js';
import { TetherSystem } from './TetherSystem.js';

export class CombatSystem {
    constructor(waveSystem) {
        this.waveSystem = waveSystem;
        this.projectiles = []; this.groundZones = []; this.laserBeams = [];
        this.homingBolts = []; this.boomerangs = []; this.windWalls = []; this.damageOrbs = [];
        this.shadowClone = null; this.particles = []; this._allTargets = [];
        this._resolverCtx = { player: null, enemies: null, minions: null, stats: null, telemetry: null, highGraphics: true, waveSystem, combatSystem: this };
        this.particlePool = new ObjectPool(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 3, color: '#00f2ff', age: 0, maxAge: 0.3 }), null, 64, 512);
    }

    clear() {
        this.projectiles.length = this.groundZones.length = this.laserBeams.length = 0;
        this.homingBolts.length = this.boomerangs.length = this.windWalls.length = this.damageOrbs.length = this._allTargets.length = 0;
        this.shadowClone = null;
        this.particlePool.releaseAll(this.particles);
    }

    spawnLinearProjectile(opts) { this.projectiles.push(new LinearProjectile(opts)); }
    spawnGroundZone(opts) { this.groundZones.push(new GroundZone(opts)); }
    spawnLaserBeam(opts) { this.laserBeams.push(new LaserBeam(opts)); }
    spawnHomingBolt(opts) { if (opts.targetEntity) this.homingBolts.push(new HomingBolt(opts)); }
    spawnBoomerang(opts) { this.boomerangs.push(new BoomerangProjectile(opts)); }

    spawnBurstParticles(x, y, color = '#00f2ff', count = 16, speedScale = 1.0, highGraphics = true) {
        const finalCount = highGraphics ? count : Math.min(6, count);
        for (let i = 0; i < finalCount; i++) {
            const pt = this.particlePool.acquire();
            const angle = Math.random() * Math.PI * 2;
            const spd = (65 + Math.random() * 195) * speedScale;
            pt.x = x; pt.y = y; pt.vx = Math.cos(angle) * spd; pt.vy = Math.sin(angle) * spd;
            pt.r = 2.5 + Math.random() * 4.5; pt.color = color; pt.age = 0; pt.maxAge = 0.26 + Math.random() * 0.22;
            this.particles.push(pt);
        }
    }

    executeSkillSlot(ctx) { return SkillCastSystem.executeSkillSlot({ ...ctx, combatSystem: this }); }
    tryAutoAttack(ctx) { return SkillCastSystem.tryAutoAttack({ ...ctx, combatSystem: this }); }
    performAttackMove(ctx) { return SkillCastSystem.performAttackMove({ ...ctx, combatSystem: this }); }

    hasRecastableSkill(slot) {
        if (this.shadowClone && this.shadowClone.recastSlot === slot) return true;
        for (let i = 0; i < this.groundZones.length; i++) {
            const z = this.groundZones[i];
            if (z.isPlayerOwned && z.recastSlot === slot) return true;
        }
        return false;
    }

    _fillTargets(enemies, minions) {
        const out = this._allTargets;
        out.length = 0;
        if (enemies) for (let i = 0; i < enemies.length; i++) out.push(enemies[i]);
        if (minions) for (let i = 0; i < minions.length; i++) out.push(minions[i]);
        return out;
    }

    _bindResolverCtx(ctx) {
        const r = this._resolverCtx;
        r.player = ctx.player; r.enemies = ctx.enemies; r.minions = ctx.minions;
        r.stats = ctx.stats; r.telemetry = ctx.telemetry || null; r.highGraphics = ctx.highGraphics !== false;
        return r;
    }

    tryRecastSkill(slot, ctx) {
        if (this.shadowClone && this.shadowClone.recastSlot === slot) {
            return SpecialSkillSystem.trySwapShadow(this, ctx.player);
        }
        for (let i = this.groundZones.length - 1; i >= 0; i--) {
            const z = this.groundZones[i];
            if (!z.isPlayerOwned || z.recastSlot !== slot) continue;
            if (z.isTraveling) { z.pendingRecast = true; return true; }
            this.detonateGroundZone(i, this._fillTargets(ctx.enemies, ctx.minions), this._bindResolverCtx(ctx));
            return true;
        }
        return false;
    }

    detonateGroundZone(index, allTargets, ctx) {
        const z = this.groundZones[index];
        const distFn = (u) => Math.hypot(u.x - z.x, u.y - z.y);
        this.spawnBurstParticles(z.x, z.y, z.color, 24, 1.4, ctx.highGraphics !== false);
        CombatResolver.resolveDelayedAreaHit(z, distFn, 0.65, 85, 30, allTargets, ctx);
        this.groundZones.splice(index, 1);
    }

    countActiveEnemyHazards(casters = []) {
        let count = 0;
        for (let i = 0; i < casters.length; i++) if (casters[i].isBusyCasting) count++;
        for (let i = 0; i < this.projectiles.length; i++) if (!this.projectiles[i].isPlayerOwned) count++;
        for (let i = 0; i < this.groundZones.length; i++) if (!this.groundZones[i].isPlayerOwned) count++;
        for (let i = 0; i < this.laserBeams.length; i++) if (!this.laserBeams[i].isPlayerOwned) count++;
        return count;
    }

    spawnEnemySpell(caster, spell, aimX, aimY, speedMult = 1.0, windupMult = 1.0, telemetry = null) {
        const effWindup = spell.windup * windupMult;
        telemetry?.onEnemyThreatSpawned(caster.champId);
        if (spell.kind === 'instant_laser_windup') {
            this.spawnLaserBeam({ ...spell, x: caster.x, y: caster.y, targetX: aimX, targetY: aimY, casterEntity: caster, delay: spell.delay * windupMult, isPlayerOwned: false });
            caster.beginCast(effWindup, spell.slot, spell.name, aimX, aimY, null);
            return;
        }
        caster.beginCast(effWindup, spell.slot, spell.name, aimX, aimY, () => {
            if (spell.kind === 'ground_aoe') {
                this.spawnGroundZone({ ...spell, startX: caster.x, startY: caster.y, x: aimX, y: aimY, casterEntity: caster, delay: spell.delay * windupMult, isPlayerOwned: false });
            } else {
                this.spawnLinearProjectile({ ...spell, x: caster.x, y: caster.y, targetX: aimX, targetY: aimY, casterEntity: caster, speed: spell.speed * speedMult, isPlayerOwned: false });
            }
        }, { hideAim: Boolean(spell.hideAimDuringWindup) });
    }

    update(dt, ctx) {
        const resolverCtx = this._bindResolverCtx(ctx);
        const allTargets = this._fillTargets(ctx.enemies, ctx.minions);
        TetherSystem.updatePlayerTether(ctx.player, dt, this, ctx.highGraphics);
        TetherSystem.updateBoomerangs(this.boomerangs, dt, ctx.player, this, ctx.highGraphics);
        SpecialSkillSystem.update(dt, this, allTargets, resolverCtx);
        this.updateProjectiles(dt, allTargets, resolverCtx);
        this.updateGroundZones(dt, allTargets, resolverCtx);
        this.updateLaserBeams(dt, allTargets, resolverCtx);
        this.updateHomingBolts(dt, resolverCtx);
        this.updateParticles(dt);
    }

    stepPlayerProjectile(p, allTargets, ctx) {
        const targetCap = p.pierceAll ? Infinity : (p.maxTargets || 1);
        for (let j = 0; j < allTargets.length; j++) {
            const target = allTargets[j];
            if (target.hp <= 0 || p.hitEntities.has(target)) continue;
            if (target.isMinion && p.pierceMinions && !p.pierceAll) continue;
            if (!CollisionSystem.sweptCircleHit(p.prevX, p.prevY, p.x, p.y, p.radius, target.x, target.y, target.hitboxRadius)) continue;
            p.hitEntities.add(target);
            CombatResolver.resolvePlayerHit(p, target, ctx);
            this.spawnBurstParticles(target.x, target.y - 22, p.color, 14, 1.1, ctx.highGraphics);
            if (p.hitEntities.size >= targetCap) return true;
        }
        return false;
    }

    stepEnemyProjectile(p, ctx) {
        const { player, highGraphics } = ctx;
        if (SpecialSkillSystem.isBlockedByWindWall(this.windWalls, p)) {
            this.spawnBurstParticles(p.x, p.y - 22, '#90e0ef', 18, 1.2, highGraphics);
            CombatResolver.recordDodge(true, ctx, p);
            return true;
        }
        if (!player || player.hp <= 0) return false;
        const sweptDist = CollisionSystem.pointToSegmentPointsDist(player.x, player.y, p.prevX, p.prevY, p.x, p.y);
        const curDist = Math.hypot(p.x - player.x, p.y - player.y);
        const hitThreshold = p.radius + player.hitboxRadius;
        if (sweptDist < p.minPlayerDist) p.minPlayerDist = sweptDist;

        if (sweptDist <= hitThreshold) {
            const bonus = p.longRangeBonusDamage && p.traveled > p.longRangeThreshold ? p.longRangeBonusDamage : 0;
            CombatResolver.resolveEnemyHit(p, p.damage + bonus, ctx);
            this.spawnBurstParticles(player.x, player.y - 24, p.color, 20, 1.25, highGraphics);
            return true;
        }
        if (!p.dodgeCounted && p.minPlayerDist <= hitThreshold + 90 && curDist > p.minPlayerDist + 42) {
            p.dodgeCounted = true;
            CombatResolver.recordDodge(p.minPlayerDist - hitThreshold <= 28, ctx, p);
        }
        return false;
    }

    updateProjectiles(dt, allTargets, ctx) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.prevX = p.x; p.prevY = p.y;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.traveled += Math.hypot(p.x - p.prevX, p.y - p.prevY);
            p.trailTimer += dt;
            if (p.trailTimer >= 0.03 && ctx.highGraphics) { p.trailTimer = 0; this.spawnBurstParticles(p.x, p.y - 16, p.color, 1, 0.3, true); }
            const hit = p.isPlayerOwned ? this.stepPlayerProjectile(p, allTargets, ctx) : this.stepEnemyProjectile(p, ctx);
            if (hit || p.traveled >= p.range) {
                if (!hit && p.splitAngle > 0 && !p.hasSplit) SpecialSkillSystem.spawnVelkozSplit(this, p);
                this.projectiles.splice(i, 1);
            }
        }
    }

    updateGroundZones(dt, allTargets, ctx) {
        for (let i = this.groundZones.length - 1; i >= 0; i--) {
            if (CombatResolver.advanceGroundZone(this.groundZones[i], dt, allTargets, ctx.player)) this.detonateGroundZone(i, allTargets, ctx);
        }
    }

    updateLaserBeams(dt, allTargets, ctx) {
        const { player } = ctx;
        for (let i = this.laserBeams.length - 1; i >= 0; i--) {
            const l = this.laserBeams[i];
            l.timer += dt;
            if (!l.fired) {
                const distFn = (u) => CollisionSystem.pointToSegmentDist(u.x, u.y, l.x, l.y, l.dirX, l.dirY, l.length);
                if (!l.isPlayerOwned && player && player.hp > 0 && distFn(player) <= l.radius + player.hitboxRadius + 25) l.wasPlayerInside = true;
                if (l.timer >= l.delay) { l.fired = true; CombatResolver.resolveDelayedAreaHit(l, distFn, 0.72, 80, 28, allTargets, ctx); }
            } else if ((l.postFireTimer += dt) >= 0.28) this.laserBeams.splice(i, 1);
        }
    }

    updateHomingBolts(dt, ctx) {
        for (let i = this.homingBolts.length - 1; i >= 0; i--) {
            const h = this.homingBolts[i];
            const target = h.targetEntity;
            if (!target || target.hp <= 0) { this.homingBolts.splice(i, 1); continue; }
            const dx = target.x - h.x; const dy = target.y - h.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= h.speed * dt + 22) {
                if (h.label === 'E') ctx.stats.skillsHit++;
                CombatResolver.resolvePlayerHit(h, target, ctx, h.label === 'AA');
                this.spawnBurstParticles(target.x, target.y - 24, h.color, 12, 0.9, ctx.highGraphics);
                this.homingBolts.splice(i, 1);
            } else { h.x += (dx / dist) * h.speed * dt; h.y += (dy / dist) * h.speed * dt; }
        }
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.age += dt;
            if (pt.age >= pt.maxAge) { this.particlePool.release(pt); this.particles.splice(i, 1); }
            else { pt.x += pt.vx * dt; pt.y += pt.vy * dt; }
        }
    }
}
