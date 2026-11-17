/**
 * Hệ thống Chiến đấu (CombatSystem): Mô phỏng đạn bay, vùng nổ, tia laser,
 * hạt nổ (ObjectPool) và điều phối va chạm sang CombatResolver.
 */

import { ObjectPool } from '../core/ObjectPool.js';
import { GroundZone, HomingBolt, LaserBeam, LinearProjectile } from '../entities/Projectile.js';
import { CollisionSystem } from './CollisionSystem.js';
import { CombatResolver } from './CombatResolver.js';
import { SkillCastSystem } from './SkillCastSystem.js';

export class CombatSystem {
    constructor(waveSystem) {
        this.waveSystem = waveSystem;
        this.projectiles = [];
        this.groundZones = [];
        this.laserBeams = [];
        this.homingBolts = [];
        this.particles = [];

        this.particlePool = new ObjectPool(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 3, color: '#00f2ff', age: 0, maxAge: 0.3 }), null, 64, 512);
    }

    clear() {
        this.projectiles.length = this.groundZones.length = this.laserBeams.length = this.homingBolts.length = 0;
        this.particlePool.releaseAll(this.particles);
    }

    spawnLinearProjectile(opts) { this.projectiles.push(new LinearProjectile(opts)); }
    spawnGroundZone(opts) { this.groundZones.push(new GroundZone(opts)); }
    spawnLaserBeam(opts) { this.laserBeams.push(new LaserBeam(opts)); }
    spawnHomingBolt(opts) { if (opts.targetEntity) this.homingBolts.push(new HomingBolt(opts)); }

    spawnBurstParticles(x, y, color = '#00f2ff', count = 16, speedScale = 1.0, highGraphics = true) {
        const finalCount = highGraphics ? count : Math.min(6, count);
        for (let i = 0; i < finalCount; i++) {
            const pt = this.particlePool.acquire();
            const angle = Math.random() * Math.PI * 2;
            const spd = (65 + Math.random() * 195) * speedScale;
            pt.x = x;
            pt.y = y;
            pt.vx = Math.cos(angle) * spd;
            pt.vy = Math.sin(angle) * spd;
            pt.r = 2.5 + Math.random() * 4.5;
            pt.color = color;
            pt.age = 0;
            pt.maxAge = 0.26 + Math.random() * 0.22;
            this.particles.push(pt);
        }
    }

    executeSkillSlot(ctx) { return SkillCastSystem.executeSkillSlot({ ...ctx, combatSystem: this }); }
    tryAutoAttack(ctx) { return SkillCastSystem.tryAutoAttack({ ...ctx, combatSystem: this }); }
    performAttackMove(ctx) { return SkillCastSystem.performAttackMove({ ...ctx, combatSystem: this }); }

    countActiveEnemyHazards(casters = []) {
        let count = casters.filter((c) => c.isBusyCasting).length;
        for (let i = 0; i < this.projectiles.length; i++) if (!this.projectiles[i].isPlayerOwned) count++;
        for (let i = 0; i < this.groundZones.length; i++) if (!this.groundZones[i].isPlayerOwned) count++;
        for (let i = 0; i < this.laserBeams.length; i++) if (!this.laserBeams[i].isPlayerOwned) count++;
        return count;
    }

    spawnEnemySpell(caster, spell, aimX, aimY, speedMult = 1.0, windupMult = 1.0) {
        const effWindup = spell.windup * windupMult;
        if (spell.kind === 'instant_laser_windup') {
            const delay = (spell.delay * windupMult) / Math.sqrt(speedMult);
            this.spawnLaserBeam({ ...spell, x: caster.x, y: caster.y, targetX: aimX, targetY: aimY, delay, isPlayerOwned: false });
            caster.beginCast(effWindup / Math.sqrt(speedMult), spell.slot, spell.name, aimX, aimY, null);
            return;
        }
        caster.beginCast(effWindup, spell.slot, spell.name, aimX, aimY, () => {
            if (spell.kind === 'ground_aoe') {
                this.spawnGroundZone({ ...spell, x: aimX, y: aimY, delay: (spell.delay * windupMult) / Math.sqrt(speedMult), isPlayerOwned: false });
            } else {
                this.spawnLinearProjectile({ ...spell, x: caster.x, y: caster.y, targetX: aimX, targetY: aimY, casterEntity: caster, speed: spell.speed * speedMult, isPlayerOwned: false });
            }
        });
    }

    update(dt, ctx) {
        const resolverCtx = { ...ctx, waveSystem: this.waveSystem, combatSystem: this };
        const allTargets = [...ctx.enemies, ...ctx.minions];
        this.updateProjectiles(dt, allTargets, resolverCtx);
        this.updateGroundZones(dt, allTargets, resolverCtx);
        this.updateLaserBeams(dt, allTargets, resolverCtx);
        this.updateHomingBolts(dt, resolverCtx);
        this.updateParticles(dt);
    }

    stepPlayerProjectile(p, allTargets, ctx) {
        for (let j = 0; j < allTargets.length; j++) {
            const target = allTargets[j];
            if (target.hp <= 0 || p.hitEntities.has(target)) continue;
            if (target.isMinion && p.pierceMinions && !p.pierceAll) continue;
            if (!CollisionSystem.isCircleHit(p.x, p.y, p.radius, target.x, target.y, target.hitboxRadius)) continue;
            p.hitEntities.add(target);
            CombatResolver.resolvePlayerHit(p, target, ctx);
            this.spawnBurstParticles(target.x, target.y - 22, p.color, 14, 1.1, ctx.highGraphics);
            if (!p.pierceAll) return true;
        }
        return false;
    }

    stepEnemyProjectile(p, ctx) {
        const { player, highGraphics } = ctx;
        if (!player || player.hp <= 0) return false;
        const dist = Math.hypot(p.x - player.x, p.y - player.y);
        const hitThreshold = p.radius + player.hitboxRadius;
        if (dist < p.minPlayerDist) p.minPlayerDist = dist;

        if (dist <= hitThreshold) {
            const bonus = p.longRangeBonusDamage && p.traveled > p.longRangeThreshold ? p.longRangeBonusDamage : 0;
            CombatResolver.resolveEnemyHit(p, p.damage + bonus, ctx);
            this.spawnBurstParticles(player.x, player.y - 24, p.color, 20, 1.25, highGraphics);
            return true;
        }
        if (!p.dodgeCounted && p.minPlayerDist <= hitThreshold + 90 && dist > p.minPlayerDist + 42) {
            p.dodgeCounted = true;
            CombatResolver.recordDodge(p.minPlayerDist - hitThreshold <= 28, ctx);
        }
        return false;
    }

    updateProjectiles(dt, allTargets, ctx) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.traveled += Math.hypot(p.vx * dt, p.vy * dt);

            p.trailTimer += dt;
            if (p.trailTimer >= 0.03 && ctx.highGraphics) {
                p.trailTimer = 0;
                this.spawnBurstParticles(p.x, p.y - 16, p.color, 1, 0.3, true);
            }

            const hit = p.isPlayerOwned ? this.stepPlayerProjectile(p, allTargets, ctx) : this.stepEnemyProjectile(p, ctx);
            if (hit || p.traveled >= p.range) this.projectiles.splice(i, 1);
        }
    }

    updateGroundZones(dt, allTargets, ctx) {
        const { player, highGraphics } = ctx;
        for (let i = this.groundZones.length - 1; i >= 0; i--) {
            const z = this.groundZones[i];
            const distFn = (u) => Math.hypot(u.x - z.x, u.y - z.y);
            z.timer += dt;
            if (!z.isPlayerOwned && player && player.hp > 0 && distFn(player) <= z.radius + player.hitboxRadius + 22) {
                z.wasPlayerInside = true;
            }
            if (z.timer >= z.delay) {
                this.spawnBurstParticles(z.x, z.y, z.color, 24, 1.4, highGraphics);
                CombatResolver.resolveDelayedAreaHit(z, distFn, 0.65, 85, 30, allTargets, ctx);
                this.groundZones.splice(i, 1);
            }
        }
    }

    updateLaserBeams(dt, allTargets, ctx) {
        const { player } = ctx;
        for (let i = this.laserBeams.length - 1; i >= 0; i--) {
            const l = this.laserBeams[i];
            l.timer += dt;
            if (!l.fired) {
                const distFn = (u) => CollisionSystem.pointToSegmentDist(u.x, u.y, l.x, l.y, l.dirX, l.dirY, l.length);
                if (!l.isPlayerOwned && player && player.hp > 0 && distFn(player) <= l.radius + player.hitboxRadius + 25) {
                    l.wasPlayerInside = true;
                }
                if (l.timer >= l.delay) {
                    l.fired = true;
                    CombatResolver.resolveDelayedAreaHit(l, distFn, 0.72, 80, 28, allTargets, ctx);
                }
            } else {
                l.postFireTimer += dt;
                if (l.postFireTimer >= 0.28) this.laserBeams.splice(i, 1);
            }
        }
    }

    updateHomingBolts(dt, ctx) {
        for (let i = this.homingBolts.length - 1; i >= 0; i--) {
            const h = this.homingBolts[i];
            const target = h.targetEntity;
            if (!target || target.hp <= 0) { this.homingBolts.splice(i, 1); continue; }
            const dx = target.x - h.x;
            const dy = target.y - h.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= h.speed * dt + 22) {
                if (h.label === 'E') ctx.stats.skillsHit++;
                CombatResolver.resolvePlayerHit(h, target, ctx, h.label === 'AA');
                this.spawnBurstParticles(target.x, target.y - 24, h.color, 12, 0.9, ctx.highGraphics);
                this.homingBolts.splice(i, 1);
            } else {
                h.x += (dx / dist) * h.speed * dt;
                h.y += (dy / dist) * h.speed * dt;
            }
        }
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.age += dt;
            if (pt.age >= pt.maxAge) {
                this.particlePool.release(pt);
                this.particles.splice(i, 1);
            } else {
                pt.x += pt.vx * dt;
                pt.y += pt.vy * dt;
            }
        }
    }
}
