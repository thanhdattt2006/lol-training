/**
 * Bộ xử lý kết quả va chạm (CombatResolver):
 * Trừ máu theo ô (1 / +1 / 2 HP), nội tại Ezreal, kích nổ dấu ấn, giảm hồi chiêu Q,
 * gắn Tether kéo (Blitz/Thresh), trói chân và chấm điểm Né Chuẩn / Lách Sát Nút.
 */

import { eventBus } from '../core/EventBus.js';
import { TetherSystem } from './TetherSystem.js';

export const CombatResolver = {
    resolvePlayerHit(source, target, { player, stats, waveSystem, combatSystem }, isAutoAttack = false) {
        if (!isAutoAttack && source.type !== 'homing') {
            stats.skillsHit++;
        }
        if (!isAutoAttack && player?.config?.id === 'ezreal') {
            player.addPassiveStack(5, 6.0);
        }
        if (source.cdrRefundOnHit > 0) {
            player.refundBasicCooldowns(source.cdrRefundOnHit);
        }

        let totalDmg = source.damage || 0;
        let detonated = false;

        if (source.detonatesMark && target.markedTimer > 0) {
            totalDmg += target.consumeMark();
            detonated = true;
            player.mp = Math.min(player.maxMp, player.mp + 25);
        }
        if (source.appliesMark && !target.isMinion) {
            target.applyMark(source.markDuration || 4.5, source.markBonusDamage || 1);
        }
        if (source.rootDuration > 0) {
            target.applyRoot(source.rootDuration);
        }

        const isLux = player?.config?.id === 'lux';
        if (totalDmg > 0) {
            target.takeDamage(totalDmg);
            eventBus.emit('audio:play', { type: 'skillHit', isBonus: detonated });
            stats.score += totalDmg * (target.isMinion ? 45 : 110);

            const markPrefix = isLux ? 'CHÓI LÒA!' : 'NỔ W!';
            const text = detonated ? `${markPrefix} -${totalDmg} HP` : `-${totalDmg} HP`;
            const color = detonated ? '#ffbe0b' : (isAutoAttack ? '#ffe066' : '#00f2ff');
            eventBus.emit('floatingText', { x: target.x, y: target.y - 48, text, color, isBig: detonated });
        } else if (source.appliesMark) {
            eventBus.emit('audio:play', { type: 'skillHit', isBonus: false });
            eventBus.emit('floatingText', {
                x: target.x,
                y: target.y - 50,
                text: isLux ? 'CHÓI LÒA (+1 HP)' : 'ĐÁNH DẤU W (+1 HP)',
                color: '#ffbe0b',
                isBig: false
            });
        }

        waveSystem.handleUnitDeath(target, { player, stats, combatSystem });
    },

    /**
     * Xử lý chung cho chiêu diện rộng/tia có thời gian trễ (Lux E & Lux R) khi kích nổ.
     */
    resolveDelayedAreaHit(area, distFn, hitRatio, dodgeRange, closeMargin, allTargets, ctx) {
        if (area.isPlayerOwned) {
            for (let i = 0; i < allTargets.length; i++) {
                const t = allTargets[i];
                if (t.hp > 0 && distFn(t) <= area.radius + t.hitboxRadius) {
                    this.resolvePlayerHit(area, t, ctx);
                }
            }
            return;
        }

        const { player } = ctx;
        if (!player || player.hp <= 0) return;

        const d = distFn(player);
        const hitThreshold = area.radius + player.hitboxRadius * hitRatio;
        if (d <= hitThreshold) {
            this.resolveEnemyHit(area, area.damage, ctx);
        } else if (area.wasPlayerInside || d <= hitThreshold + dodgeRange) {
            this.recordDodge(d <= hitThreshold + closeMargin, ctx, area);
        }
    },

    recordDodge(isCloseDodge, { player, stats, telemetry = null }, hazard = null) {
        stats.dodgedCount++;
        stats.dodgeStreak++;
        if (stats.dodgeStreak > stats.maxDodgeStreak) {
            stats.maxDodgeStreak = stats.dodgeStreak;
        }
        if (telemetry) {
            let side = 0;
            if (hazard && typeof hazard.vx === 'number' && player) {
                const cross = hazard.vx * (player.y - hazard.y) - hazard.vy * (player.x - hazard.x);
                side = cross > 0 ? 1 : cross < 0 ? -1 : 0;
            }
            telemetry.recordDodge({ casterId: hazard?.casterId || null, side });
        }

        const pts = (isCloseDodge ? 80 : 40) + stats.dodgeStreak * (isCloseDodge ? 10 : 5);
        stats.score += pts;

        if (isCloseDodge) {
            stats.closeDodgeCount++;
            eventBus.emit('audio:play', { type: 'closeDodge' });
        }

        eventBus.emit('floatingText', {
            x: player.x,
            y: player.y - (isCloseDodge ? 54 : 46),
            text: `${isCloseDodge ? 'LÁCH SÁT NÚT!' : 'NÉ CHUẨN!'} +${pts}`,
            color: isCloseDodge ? '#00f2ff' : '#3dff8b',
            isBig: isCloseDodge
        });
        eventBus.emit('player:dodged', { isCloseDodge, scoreDelta: pts, streak: stats.dodgeStreak });
    },

    resolveEnemyHit(hazard, rawDamage, { player, stats, telemetry = null }) {
        stats.hitsTaken++;
        stats.dodgeStreak = 0;
        telemetry?.recordHit(hazard?.casterId || null);
        player.recentHitGraceTimer = 0.65;

        const dmg = player.takeDamage(rawDamage || 1);
        eventBus.emit('audio:play', { type: 'damageTaken' });
        eventBus.emit('player:damaged', { amount: dmg });

        if (hazard.pullMode && player.ccImmuneTimer <= 0 && TetherSystem.attachTether(player, hazard)) {
            const label = hazard.pullMode === 'thresh_tugs' ? 'ÁN TỬ (2 NHỊP)!' : 'BỊ KÉO!';
            eventBus.emit('floatingText', {
                x: player.x, y: player.y - 54,
                text: `${label} -${dmg} HP`, color: hazard.color || '#ffbe0b', isBig: true
            });
        } else if (hazard.pullDistance > 0 && player.ccImmuneTimer <= 0) {
            const ox = hazard.casterEntity ? hazard.casterEntity.x : hazard.startX;
            const oy = hazard.casterEntity ? hazard.casterEntity.y : hazard.startY;
            const dx = ox - player.x; const dy = oy - player.y;
            const d = Math.hypot(dx, dy) || 1;
            const pull = Math.min(d, hazard.pullDistance);
            player.setMoveTarget(player.x + (dx / d) * pull, player.y + (dy / d) * pull);
            player.x = player.targetX; player.y = player.targetY;
            player.stopMovement();
            if (hazard.rootDuration) player.applyRoot(hazard.rootDuration);
            eventBus.emit('floatingText', {
                x: player.x, y: player.y - 54, text: `BỊ KÉO! -${dmg} HP`, color: '#ffbe0b', isBig: true
            });
        } else if (hazard.rootDuration > 0 && player.applyRoot(hazard.rootDuration)) {
            eventBus.emit('floatingText', {
                x: player.x, y: player.y - 54, text: `BỊ TRÓI! -${dmg} HP`, color: '#c77dff', isBig: true
            });
        } else if (hazard.pullMode || hazard.pullDistance > 0 || hazard.rootDuration > 0) {
            eventBus.emit('floatingText', {
                x: player.x, y: player.y - 52,
                text: dmg > 0 ? `MIỄN CC! -${dmg} HP` : 'MIỄN CC!', color: '#7bf1ff', isBig: false
            });
        } else {
            eventBus.emit('floatingText', {
                x: player.x, y: player.y - 50, text: `-${dmg} HP`, color: '#ff2a55', isBig: true
            });
        }

        if (player.hp <= 0) eventBus.emit('player:gameover');
    },

    /**
     * Advances a GroundZone (Lux E flying orb + slow aura). Returns true when ready to detonate.
     */
    advanceGroundZone(z, dt, allTargets, player) {
        if (z.isTraveling) {
            const dx = z.x - z.orbX;
            const dy = z.y - z.orbY;
            const dist = Math.hypot(dx, dy);
            const step = z.travelSpeed * dt;
            if (dist <= step + 4) {
                z.orbX = z.x; z.orbY = z.y; z.isTraveling = false;
                return Boolean(z.pendingRecast);
            }
            z.orbX += (dx / dist) * step;
            z.orbY += (dy / dist) * step;
            return false;
        }
        z.timer += dt;
        if (!z.isPlayerOwned && player && player.hp > 0) {
            const dp = Math.hypot(player.x - z.x, player.y - z.y);
            if (dp <= z.radius + player.hitboxRadius + 22) z.wasPlayerInside = true;
            if (z.slowMultiplier > 0 && dp <= z.radius + player.hitboxRadius * 0.7) player.applySlow(z.slowMultiplier, 0.25);
        } else if (z.isPlayerOwned && z.slowMultiplier > 0) {
            for (let j = 0; j < allTargets.length; j++) {
                const u = allTargets[j];
                if (u.hp > 0 && Math.hypot(u.x - z.x, u.y - z.y) <= z.radius + u.hitboxRadius) u.applySlow(z.slowMultiplier, 0.25);
            }
        }
        return z.timer >= z.delay;
    }
};
