/**
 * Hệ thống Trí tuệ Nhân tạo (AI System):
 * - Tướng mục tiêu Đường Giữa (Yasuo/Zed): Jiggle-step & Sidestep vuông góc 90° khi né đạn.
 * - 5 Tướng Vòng Ngoài: Tuần tra vòng tròn, phát hiện Bụi Cỏ (Bush Stealth) & điều phối niệm chiêu.
 */

import { WORLD } from '../config/constants.js';
import { getDifficultyState } from '../config/difficultyCurve.js';
import { eventBus } from '../core/EventBus.js';
import { pickCasterSpell } from '../data/perimeterCasters.data.js';
import { CollisionSystem } from './CollisionSystem.js';

export class AISystem {
    constructor() {
        this.hazardTimer = 0.85;
        this.lastCasterIndex = -1;
    }

    reset() {
        this.hazardTimer = 1.0;
        this.lastCasterIndex = -1;
    }

    /**
     * AI né chiêu 90° + di chuyển Jiggle-step cho Yasuo / Zed trên vùng sân mở rộng.
     */
    updateLaneTargetBot(bot, dt, projectiles, diffState = null) {
        if (bot.rootTimer > 0 || bot.castLockTimer > 0) return;

        const profile = diffState || getDifficultyState(0, 0);
        bot.aiChangeDirTimer -= dt;
        bot.aiReactionCooldown = Math.max(0, bot.aiReactionCooldown - dt);

        if (bot.aiReactionCooldown <= 0 && projectiles.length > 0) {
            for (let i = 0; i < projectiles.length; i++) {
                const proj = projectiles[i];
                if (!proj.isPlayerOwned || proj.type !== 'linear') continue;

                const toBotX = bot.x - proj.x;
                const toBotY = bot.y - proj.y;
                const dist = Math.hypot(toBotX, toBotY);

                if (dist < 420 && dist > 30) {
                    const dot = (toBotX * proj.vx + toBotY * proj.vy) / (dist * proj.speed);
                    if (dot > 0.86) {
                        if (Math.random() < profile.botDodgeChance) {
                            const perpX = -proj.vy / proj.speed;
                            const perpY = proj.vx / proj.speed;
                            const side = Math.random() > 0.5 ? 1 : -1;
                            const dodgeDist = 110 + Math.random() * 65;
                            bot.setMoveTarget(
                                bot.x + perpX * side * dodgeDist,
                                bot.y + perpY * side * dodgeDist
                            );
                        }
                        bot.aiReactionCooldown = profile.botReactionCooldown;
                        bot.aiChangeDirTimer = 0.55;
                        return;
                    }
                }
            }
        }

        if (bot.aiChangeDirTimer <= 0 || !bot.isMoving) {
            bot.aiChangeDirTimer = profile.botJiggleInterval * (0.7 + Math.random() * 0.6);
            const angle = Math.random() * Math.PI * 2;
            const stepDist = 110 + Math.random() * 170;
            const limX = WORLD.ARENA_RX * 0.72;
            const limY = WORLD.ARENA_RY * 0.68;
            const nx = Math.max(-limX, Math.min(limX, bot.x + Math.cos(angle) * stepDist));
            const ny = Math.max(-limY, Math.min(limY, bot.y + Math.sin(angle) * stepDist));
            bot.setMoveTarget(nx, ny);
        }
    }

    /**
     * Cập nhật chuyển động 5 tướng vòng ngoài & phát hiện trạng thái Ẩn Thân Bụi Cỏ.
     */
    updatePerimeterCasters(casters, dt) {
        for (let i = 0; i < casters.length; i++) {
            const caster = casters[i];
            caster.updateOrbit(dt);

            const nowInBush = CollisionSystem.isPointInBush(caster.x, caster.y);
            if (nowInBush !== caster.isInBush) {
                caster.isInBush = nowInBush;
                eventBus.emit('bush:rustle', { x: caster.x, y: caster.y, entered: nowInBush });
            }
        }
    }

    /**
     * Bộ đếm nhịp tung chiêu của 5 tướng vòng ngoài theo 1 đường cong tăng dần (chống Chain-CC).
     */
    updateHazardSpawner(dt, { modeConfig, casters, player, diffState = null, timeSurvived = 0, score = 0, combatSystem }) {
        if (!modeConfig?.spawnEnemyHazards || casters.length === 0 || !player) return;

        this.hazardTimer -= dt;
        if (this.hazardTimer > 0) return;

        const profile = diffState || getDifficultyState(timeSurvived, score);
        // Chống Chain-CC: tạm hoãn xả chiêu khi người chơi đang bị Trói hoặc vừa trúng chiêu
        if (player.rootTimer > 0 || player.recentHitGraceTimer > 0) {
            this.hazardTimer = 0.55;
            return;
        }

        const activeEnemyCount = combatSystem.countActiveEnemyHazards(casters);
        if (activeEnemyCount >= (profile.maxSimultaneousHazards || 1)) {
            this.hazardTimer = 0.35;
            return;
        }

        this.hazardTimer = profile.hazardInterval;

        const available = casters.filter((c, idx) => !c.isBusyCasting && idx !== this.lastCasterIndex);
        if (available.length === 0) return;

        const caster = available[Math.floor(Math.random() * available.length)];
        this.lastCasterIndex = casters.indexOf(caster);

        const spell = pickCasterSpell(caster.config);
        if (!spell) return;

        const aim = this.computePredictiveAim(player);
        combatSystem.spawnEnemySpell(caster, spell, aim.x, aim.y, profile.hazardSpeedMult, profile.windupMult || 1.0);
    }

    computePredictiveAim(player) {
        let aimX = player.x;
        let aimY = player.y;

        if (player.isMoving && Math.random() < 0.52) {
            const dx = player.targetX - player.x;
            const dy = player.targetY - player.y;
            const d = Math.hypot(dx, dy);
            if (d > 15) {
                const leadTime = 0.24 + Math.random() * 0.28;
                aimX += (dx / d) * player.getCurrentMoveSpeed() * leadTime;
                aimY += (dy / d) * player.getCurrentMoveSpeed() * leadTime;
            }
        } else {
            aimX += (Math.random() - 0.5) * 35;
            aimY += (Math.random() - 0.5) * 35;
        }

        const maxX = WORLD.ARENA_RX * 0.85;
        const maxY = WORLD.ARENA_RY * 0.85;
        return {
            x: Math.max(-maxX, Math.min(maxX, aimX)),
            y: Math.max(-maxY, Math.min(maxY, aimY))
        };
    }
}
