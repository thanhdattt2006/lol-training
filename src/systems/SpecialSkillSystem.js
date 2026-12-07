/**
 * Phase 17 Special Skill Mechanics:
 * - Yasuo W Wind Wall (destroys enemy linear projectiles on contact)
 * - Zed W Living Shadow (clone placement, W2 swap, mirrored Q/E)
 * - Ahri Q Returning Damage Orb (outbound + return piercing damage)
 * - Vel'Koz Q 90-degree Plasma Fission Split
 */
import { eventBus } from '../core/EventBus.js';
import { CollisionSystem } from './CollisionSystem.js';
import { CombatResolver } from './CombatResolver.js';
import { clampPointToArena } from './TetherSystem.js';

export const SpecialSkillSystem = {
    spawnWindWall(combatSystem, player, targetX, targetY, skill) {
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        const len = Math.hypot(dx, dy) || 1;
        const dirX = dx / len;
        const dirY = dy / len;
        const dist = Math.min(len, skill.range || 220);
        const cx = player.x + dirX * dist;
        const cy = player.y + dirY * dist;
        const halfW = (skill.wallWidth || 195) * 0.5;
        const perpX = -dirY;
        const perpY = dirX;
        combatSystem.windWalls.push({
            cx, cy,
            x1: cx - perpX * halfW, y1: cy - perpY * halfW,
            x2: cx + perpX * halfW, y2: cy + perpY * halfW,
            angle: Math.atan2(dirY, dirX),
            halfW,
            timer: skill.duration || 3.75,
            maxTimer: skill.duration || 3.75,
            color: skill.color || '#90e0ef'
        });
        combatSystem.spawnBurstParticles(cx, cy - 18, skill.color || '#90e0ef', 18, 1.1);
        eventBus.emit('floatingText', { x: cx, y: cy - 48, text: 'TƯỜNG GIÓ!', color: '#90e0ef', isBig: false });
    },

    spawnShadowClone(combatSystem, player, targetX, targetY, skill) {
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        const dist = Math.hypot(dx, dy) || 1;
        const step = Math.min(dist, skill.range || 420);
        const clamped = clampPointToArena(player.x + (dx / dist) * step, player.y + (dy / dist) * step);
        combatSystem.shadowClone = {
            x: clamped.x, y: clamped.y,
            facingAngle: Math.atan2(dy, dx),
            timer: skill.duration || 5.0,
            maxTimer: skill.duration || 5.0,
            recastSlot: skill.recastSlot || 'W'
        };
        combatSystem.spawnBurstParticles(clamped.x, clamped.y - 24, '#e63946', 18, 1.1);
    },

    trySwapShadow(combatSystem, player) {
        const sc = combatSystem.shadowClone;
        if (!sc || !player) return false;
        const ox = player.x; const oy = player.y;
        player.x = sc.x; player.y = sc.y;
        player.targetX = sc.x; player.targetY = sc.y;
        player.isMoving = false;
        sc.x = ox; sc.y = oy;
        sc.recastSlot = null; // One swap per cast like real LoL Zed W2
        combatSystem.spawnBurstParticles(player.x, player.y - 24, '#ff2a55', 20, 1.2);
        eventBus.emit('audio:play', { type: 'flash' });
        eventBus.emit('floatingText', { x: player.x, y: player.y - 54, text: 'HOÁN ĐỔI BÓNG!', color: '#ff4d6d', isBig: false });
        return true;
    },

    spawnDamageBoomerang(combatSystem, player, targetX, targetY, skill) {
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        const len = Math.hypot(dx, dy) || 1;
        combatSystem.damageOrbs.push({
            x: player.x, y: player.y, prevX: player.x, prevY: player.y,
            dirX: dx / len, dirY: dy / len, angle: Math.atan2(dy, dx),
            speed: skill.speed || 950, returnSpeed: skill.returnSpeed || 1120,
            range: skill.range || 540, traveled: 0, returning: false,
            radius: skill.radius || 36, damage: skill.damage || 1,
            color: skill.color || '#48bfe3', visualStyle: skill.visualStyle || 'ahri_q',
            hitOut: new Set(), hitBack: new Set(), detonatesMark: true
        });
    },

    spawnVelkozSplit(combatSystem, p) {
        if (!p.splitAngle || p.hasSplit) return;
        p.hasSplit = true;
        const baseAngle = p.angle;
        const splitRange = p.splitRange || 440;
        const splitSpeed = p.splitSpeed || 840;
        for (const sign of [-1, 1]) {
            const ang = baseAngle + sign * p.splitAngle;
            combatSystem.spawnLinearProjectile({
                x: p.x, y: p.y,
                targetX: p.x + Math.cos(ang) * splitRange,
                targetY: p.y + Math.sin(ang) * splitRange,
                speed: splitSpeed, range: splitRange, radius: Math.max(22, p.radius - 4),
                damage: p.damage, color: p.color, secondaryColor: p.secondaryColor,
                visualStyle: 'velkoz_q', isPlayerOwned: false,
                casterEntity: p.casterEntity, skillName: "Vel'Koz Q (Tách)",
                hasSplit: true, spawnTime: p.spawnTime
            });
        }
        combatSystem.spawnBurstParticles(p.x, p.y - 20, p.color, 14, 1.0);
    },

    isBlockedByWindWall(windWalls, p) {
        if (p.isPlayerOwned || windWalls.length === 0) return false;
        for (let i = 0; i < windWalls.length; i++) {
            const w = windWalls[i];
            const d = CollisionSystem.pointToSegmentPointsDist(p.x, p.y, w.x1, w.y1, w.x2, w.y2);
            if (d <= p.radius + 14) return true;
        }
        return false;
    },

    update(dt, combatSystem, allTargets, ctx) {
        const { player, highGraphics } = ctx;
        for (let i = combatSystem.windWalls.length - 1; i >= 0; i--) {
            combatSystem.windWalls[i].timer -= dt;
            if (combatSystem.windWalls[i].timer <= 0) combatSystem.windWalls.splice(i, 1);
        }
        if (combatSystem.shadowClone) {
            combatSystem.shadowClone.timer -= dt;
            if (combatSystem.shadowClone.timer <= 0) combatSystem.shadowClone = null;
        }
        for (let i = combatSystem.damageOrbs.length - 1; i >= 0; i--) {
            const orb = combatSystem.damageOrbs[i];
            orb.prevX = orb.x; orb.prevY = orb.y;
            if (!orb.returning) {
                const step = orb.speed * dt;
                orb.x += orb.dirX * step; orb.y += orb.dirY * step;
                orb.traveled += step;
                if (orb.traveled >= orb.range) orb.returning = true;
            } else {
                if (!player || player.hp <= 0) { combatSystem.damageOrbs.splice(i, 1); continue; }
                const dx = player.x - orb.x; const dy = player.y - orb.y;
                const dist = Math.hypot(dx, dy);
                const step = orb.returnSpeed * dt;
                if (dist <= step + 28) { combatSystem.damageOrbs.splice(i, 1); continue; }
                orb.x += (dx / dist) * step; orb.y += (dy / dist) * step;
                orb.angle = Math.atan2(dy, dx);
            }
            const hitSet = orb.returning ? orb.hitBack : orb.hitOut;
            for (let j = 0; j < allTargets.length; j++) {
                const t = allTargets[j];
                if (t.hp <= 0 || hitSet.has(t)) continue;
                if (!CollisionSystem.sweptCircleHit(orb.prevX, orb.prevY, orb.x, orb.y, orb.radius, t.x, t.y, t.hitboxRadius)) continue;
                hitSet.add(t);
                CombatResolver.resolvePlayerHit(orb, t, ctx);
                combatSystem.spawnBurstParticles(t.x, t.y - 22, orb.returning ? '#ffffff' : orb.color, 12, 1.0, highGraphics);
            }
        }
    }
};
