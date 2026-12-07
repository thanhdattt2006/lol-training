/**
 * Hệ thống Trí tuệ Nhân tạo (AI System):
 * - Tướng mục tiêu Đường Giữa (Yasuo/Zed): Jiggle-step & Sidestep vuông góc 90° khi né đạn.
 * - 5 Tướng Vòng Ngoài: Tuần tra, phát hiện Bụi Cỏ (Bush Stealth), kiểm tra tầm thật & tăng `enemySkillsCast`.
 */

import { WORLD } from '../config/constants.js';
import { getDifficultyState } from '../config/difficultyCurve.js';
import { eventBus } from '../core/EventBus.js';
import { getInRangeCasterSpells, pickCasterSpell } from '../data/perimeterCasters.data.js';
import { CollisionSystem } from './CollisionSystem.js';

export class AISystem {
    constructor() {
        this.hazardTimer = 0.85;
        this.lastCasterIndex = -1;
        this._inRangeAll = [];
        this._inRangePreferred = [];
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

        const profile = diffState || getDifficultyState(0);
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
     * Điều phối xả chiêu dựa trên khoảng cách thực tế (tether spacing) & đếm `enemySkillsCast`.
     */
    updateHazardSpawner(dt, { modeConfig, casters, player, diffState = null, stats = null, telemetry = null, combatSystem }) {
        if (!modeConfig?.spawnEnemyHazards || casters.length === 0 || !player) return;

        this.hazardTimer -= dt;
        if (this.hazardTimer > 0) return;

        const profile = diffState || getDifficultyState({ enemySkillsCast: stats?.enemySkillsCast || 0 });
        if (player.rootTimer > 0 || player.recentHitGraceTimer > 0 || player.activeTether) {
            this.hazardTimer = 0.55;
            return;
        }

        const activeEnemyCount = combatSystem.countActiveEnemyHazards(casters);
        if (activeEnemyCount >= (profile.maxSimultaneousHazards || 1)) {
            this.hazardTimer = 0.35;
            return;
        }

        const inRangeAll = this._inRangeAll;
        const inRangePreferred = this._inRangePreferred;
        inRangeAll.length = 0;
        inRangePreferred.length = 0;
        for (let i = 0; i < casters.length; i++) {
            const c = casters[i];
            if (c.isBusyCasting) continue;
            const dist = Math.hypot(player.x - c.x, player.y - c.y);
            if (getInRangeCasterSpells(c.config, dist).length === 0) continue;
            const entry = { caster: c, index: i, dist };
            inRangeAll.push(entry);
            if (i !== this.lastCasterIndex) inRangePreferred.push(entry);
        }

        const pool = inRangePreferred.length > 0 ? inRangePreferred : inRangeAll;
        if (pool.length === 0) {
            this.hazardTimer = 0.25;
            return;
        }

        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const spell = pickCasterSpell(chosen.caster.config, chosen.dist);
        if (!spell) return;

        this.lastCasterIndex = chosen.index;
        this.hazardTimer = profile.hazardInterval;

        const aim = this.computePredictiveAim(player, chosen.caster, spell);
        combatSystem.spawnEnemySpell(chosen.caster, spell, aim.x, aim.y, 1.0, 1.0, telemetry);
        if (stats) stats.enemySkillsCast = (stats.enemySkillsCast || 0) + 1;
    }

    computePredictiveAim(player, caster = null, spell = null) {
        let aimX = player.x;
        let aimY = player.y;

        if (player.isMoving && Math.random() < 0.52) {
            const dx = player.targetX - player.x;
            const dy = player.targetY - player.y;
            const d = Math.hypot(dx, dy);
            if (d > 15) {
                const leadTime = 0.20 + Math.random() * 0.24;
                aimX += (dx / d) * player.getCurrentMoveSpeed() * leadTime;
                aimY += (dy / d) * player.getCurrentMoveSpeed() * leadTime;
            }
        } else {
            aimX += (Math.random() - 0.5) * 32;
            aimY += (Math.random() - 0.5) * 32;
        }

        const maxX = WORLD.ARENA_RX * 0.88;
        const maxY = WORLD.ARENA_RY * 0.88;
        aimX = Math.max(-maxX, Math.min(maxX, aimX));
        aimY = Math.max(-maxY, Math.min(maxY, aimY));

        if (caster && spell?.kind === 'ground_aoe' && spell.range > 0) {
            const dx = aimX - caster.x;
            const dy = aimY - caster.y;
            const dist = Math.hypot(dx, dy);
            if (dist > spell.range) {
                aimX = caster.x + (dx / dist) * spell.range;
                aimY = caster.y + (dy / dist) * spell.range;
            }
        }

        return { x: aimX, y: aimY };
    }
}
