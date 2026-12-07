/**
 * Manages authentic multi-frame displacement tethers (Blitzcrank Q continuous grab,
 * Thresh Q 1.35s 2-tug spectral chain) and returning boomerangs (Lux W wand).
 */
import { WORLD } from '../config/constants.js';
import { eventBus } from '../core/EventBus.js';

const THRESH_TUG_WINDOWS = Object.freeze([
    Object.freeze({ start: 0.15, end: 0.38 }),
    Object.freeze({ start: 0.70, end: 0.93 })
]);

export function clampPointToArena(x, y) {
    const rx = WORLD.ARENA_RX - 24;
    const ry = WORLD.ARENA_RY - 24;
    const norm = Math.hypot(x / rx, y / ry);
    if (norm > 1) return { x: x / norm, y: y / norm };
    return { x, y };
}

export const TetherSystem = {
    attachTether(player, hazard) {
        if (!player || !hazard?.pullMode) return false;
        const caster = hazard.casterEntity || null;
        const anchorX = caster ? caster.x : hazard.startX;
        const anchorY = caster ? caster.y : hazard.startY;

        if (hazard.pullMode === 'blitz_grab') {
            if (caster) caster.tetherLockTimer = Math.max(caster.tetherLockTimer || 0, 0.45);
            player.activeTether = {
                mode: 'blitz_grab',
                style: 'blitz_q',
                color: hazard.color || '#ffbe0b',
                caster,
                anchorX,
                anchorY,
                speed: hazard.pullSpeed || 1450,
                stopOffset: hazard.pullStopOffset || 76,
                duration: hazard.rootDuration || 0.65,
                elapsed: 0
            };
            player.applyRoot(hazard.rootDuration || 0.65);
            return true;
        }

        if (hazard.pullMode === 'thresh_tugs') {
            if (caster) caster.tetherLockTimer = Math.max(caster.tetherLockTimer || 0, 0.45);
            const dur = hazard.tugDuration || hazard.rootDuration || 1.35;
            player.activeTether = {
                mode: 'thresh_tugs',
                style: 'thresh_q',
                color: hazard.color || '#00f5d4',
                caster,
                anchorX,
                anchorY,
                tugSpeed: hazard.tugSpeed || 315,
                duration: dur,
                elapsed: 0,
                tugsTriggered: 0,
                sparkTimer: 0
            };
            player.applyRoot(dur);
            return true;
        }
        return false;
    },

    updatePlayerTether(player, dt, combatSystem, highGraphics = true) {
        const tether = player?.activeTether;
        if (!tether) return;
        if (player.hp <= 0 || player.ccImmuneTimer > 0) {
            player.activeTether = null;
            return;
        }

        const ox = tether.caster ? tether.caster.x : tether.anchorX;
        const oy = tether.caster ? tether.caster.y : tether.anchorY;
        tether.anchorX = ox;
        tether.anchorY = oy;

        const prevElapsed = tether.elapsed;
        tether.elapsed += dt;

        if (tether.mode === 'blitz_grab') {
            const dx = ox - player.x;
            const dy = oy - player.y;
            const dist = Math.hypot(dx, dy);
            if (dist > tether.stopOffset) {
                const step = Math.min(dist - tether.stopOffset, tether.speed * dt);
                const next = clampPointToArena(player.x + (dx / dist) * step, player.y + (dy / dist) * step);
                const moved = Math.hypot(next.x - player.x, next.y - player.y);
                player.x = next.x;
                player.y = next.y;
                player.targetX = next.x;
                player.targetY = next.y;
                if (moved < 0.5) tether.arrived = true;
            } else {
                tether.arrived = true;
            }
            if (tether.arrived || tether.elapsed >= tether.duration) {
                player.activeTether = null;
            }
            return;
        }

        if (tether.mode === 'thresh_tugs') {
            let activeTug = false;
            for (let i = 0; i < THRESH_TUG_WINDOWS.length; i++) {
                const win = THRESH_TUG_WINDOWS[i];
                if (prevElapsed < win.start && tether.elapsed >= win.start) {
                    tether.tugsTriggered++;
                    combatSystem?.spawnBurstParticles(player.x, player.y - 24, tether.color, 10, 0.9, highGraphics);
                }
                if (tether.elapsed >= win.start && tether.elapsed <= win.end) {
                    activeTug = true;
                }
            }

            if (activeTug) {
                const dx = ox - player.x;
                const dy = oy - player.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 60) {
                    const step = Math.min(dist - 60, tether.tugSpeed * dt);
                    const next = clampPointToArena(player.x + (dx / dist) * step, player.y + (dy / dist) * step);
                    player.x = next.x;
                    player.y = next.y;
                    player.targetX = next.x;
                    player.targetY = next.y;
                }
            }

            if (tether.elapsed >= tether.duration || player.rootTimer <= 0) {
                player.activeTether = null;
            }
        }
    },

    updateBoomerangs(boomerangs, dt, player, combatSystem, highGraphics = true) {
        for (let i = boomerangs.length - 1; i >= 0; i--) {
            const b = boomerangs[i];
            b.spinAngle += dt * 16;

            if (!b.returning) {
                const step = b.speed * dt;
                b.x += b.dirX * step;
                b.y += b.dirY * step;
                b.traveled += step;
                if (b.traveled >= b.range) {
                    b.returning = true;
                }
            } else {
                if (!player || player.hp <= 0) {
                    boomerangs.splice(i, 1);
                    continue;
                }
                const dx = player.x - b.x;
                const dy = player.y - b.y;
                const dist = Math.hypot(dx, dy);
                const step = b.returnSpeed * dt;
                if (dist <= step + 30) {
                    player.addShield(b.shieldAmount, b.shieldDuration, b.maxShield);
                    combatSystem?.spawnBurstParticles(player.x, player.y - 24, b.color, 16, 1.0, highGraphics);
                    eventBus.emit('audio:play', { type: 'skillCast', slot: 'W' });
                    eventBus.emit('floatingText', {
                        x: player.x,
                        y: player.y - 58,
                        text: `+${b.shieldAmount} GIÁP (LƯỢT VỀ)!`,
                        color: '#90f1ef',
                        isBig: false
                    });
                    boomerangs.splice(i, 1);
                } else {
                    b.x += (dx / dist) * step;
                    b.y += (dy / dist) * step;
                    b.angle = Math.atan2(dy, dx);
                }
            }
        }
    }
};
