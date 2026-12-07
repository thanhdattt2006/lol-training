/**
 * Bộ xử lý thực thi Kỹ năng & Đánh thường của Tướng người chơi (Q, W, E, R, D, F, AA).
 */

import { eventBus } from '../core/EventBus.js';
import { CollisionSystem } from './CollisionSystem.js';
import { ExtraSkillExecutor } from './ExtraSkillExecutor.js';

export const SkillCastSystem = {
    executeSkillSlot({ player, slot, skill, targetX, targetY, enemies, minions, stats, modeConfig, combatSystem }) {
        if (!player || player.hp <= 0 || !skill) return false;

        if (combatSystem.tryRecastSkill(slot, { player, enemies, minions, stats })) {
            eventBus.emit('skill:executed', { slot });
            return true;
        }

        if (player.cooldowns[slot] > 0) return false;
        if (player.castLockTimer > 0 && slot !== 'D' && slot !== 'F') return false;

        const isMobility = skill.type === 'blink_homing' || skill.type === 'instant_blink' || skill.type === 'multi_dash_homing' || skill.type === 'dash_damage';
        if ((player.rootTimer > 0 || player.activeTether) && isMobility) {
            eventBus.emit('floatingText', { x: player.x, y: player.y - 50, text: 'ĐANG BỊ KHỐNG CHẾ!', color: '#ff4d6d', isBig: false });
            return false;
        }
        const effMana = (skill.type === 'multi_dash_homing' && player.rChargesLeft > 0) ? 0 : skill.manaCost;
        if (player.mp < effMana) {
            eventBus.emit('floatingText', { x: player.x, y: player.y - 50, text: 'HẾT MANA!', color: '#54a0ff', isBig: false });
            return false;
        }

        const effCd = (skill.type === 'instant_blink' && modeConfig?.flashCooldownOverride)
            ? modeConfig.flashCooldownOverride : skill.cooldown;
        player.mp -= effMana;
        player.cooldowns[slot] = effCd;
        player.maxCooldowns[slot] = effCd;
        eventBus.emit('skill:executed', { slot });

        if (ExtraSkillExecutor.canHandle(skill)) {
            return ExtraSkillExecutor.execute({
                player, slot, skill, targetX, targetY, enemies, minions, stats, combatSystem,
                blinkTowards: this.blinkTowards.bind(this)
            });
        }

        if (skill.type === 'instant_blink') {
            this.blinkTowards(player, targetX, targetY, skill.range, '#ffe64d', '#ffe64d', combatSystem);
            player.faceTowards(targetX, targetY);
            eventBus.emit('audio:play', { type: 'flash' });
            eventBus.emit('floatingText', { x: player.x, y: player.y - 55, text: 'TỐC BIẾN!', color: '#ffe64d', isBig: false });
            return true;
        }
        if (skill.type === 'heal_haste') {
            if (skill.healAmount > 0) player.heal(skill.healAmount);
            if (skill.speedBoost > 0) player.applySpeedBoost(skill.speedBoost, skill.boostDuration);
            combatSystem.spawnBurstParticles(player.x, player.y - 20, skill.color, 18, 1.15);
            eventBus.emit('audio:play', { type: 'skillCast', slot: 'W' });
            const text = skill.healAmount > 0 ? `+${skill.healAmount} HP HỒI MÁU!` : 'TỐC HÀNH!';
            eventBus.emit('floatingText', { x: player.x, y: player.y - 55, text, color: skill.color, isBig: true });
            return true;
        }
        if (skill.type === 'shield_buff') {
            player.applyShield(skill.shieldAmount, skill.shieldDuration);
            combatSystem.spawnBurstParticles(player.x, player.y - 20, skill.color, 16, 1.0);
            eventBus.emit('audio:play', { type: 'skillCast', slot: 'W' });
            eventBus.emit('floatingText', { x: player.x, y: player.y - 55, text: `+${skill.shieldAmount} GIÁP ẢO!`, color: '#e0fbfc', isBig: false });
            return true;
        }
        if (skill.type === 'boomerang_shield') {
            player.faceTowards(targetX, targetY);
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            player.startCast(skill.castTime, skill.name, slot, () => {
                player.addShield(skill.shieldAmount, skill.shieldDuration, skill.maxShield || 2);
                combatSystem.spawnBoomerang({ ...skill, x: player.x, y: player.y, targetX, targetY });
                combatSystem.spawnBurstParticles(player.x, player.y - 20, skill.color, 14, 0.95);
                eventBus.emit('floatingText', { x: player.x, y: player.y - 55, text: `+${skill.shieldAmount} GIÁP ẢO!`, color: '#e0fbfc', isBig: false });
            });
            return true;
        }
        if (skill.type === 'cleanse') {
            player.applyCleanse(skill.ccImmuneDuration || 1.8, skill.speedBoost || 0.25, skill.boostDuration || 1.4);
            combatSystem.spawnBurstParticles(player.x, player.y - 22, skill.color || '#7bf1ff', 22, 1.25);
            eventBus.emit('audio:play', { type: 'cleanse' });
            eventBus.emit('floatingText', { x: player.x, y: player.y - 58, text: 'THANH TẨY!', color: '#7bf1ff', isBig: true });
            return true;
        }
        if (skill.type === 'blink_homing') {
            this.castArcaneShift(player, slot, skill, targetX, targetY, enemies, minions, stats, combatSystem);
            return true;
        }

        player.faceTowards(targetX, targetY);
        stats.skillsCast++;
        eventBus.emit('audio:play', { type: 'skillCast', slot });
        player.startCast(skill.castTime, skill.name, slot, () => {
            this.spawnDirectionalSkill(player, skill, targetX, targetY, combatSystem);
        });
        return true;
    },

    blinkTowards(player, targetX, targetY, maxRange, startColor, endColor, combatSystem) {
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        const dist = Math.hypot(dx, dy);
        const step = Math.min(dist, maxRange);

        combatSystem.spawnBurstParticles(player.x, player.y - 20, startColor, 18, 1.2);
        const nx = player.x + (dist > 1 ? (dx / dist) * step : 0);
        const ny = player.y + (dist > 1 ? (dy / dist) * step : 0);

        player.setMoveTarget(nx, ny);
        player.x = player.targetX;
        player.y = player.targetY;
        player.isMoving = false;
        combatSystem.spawnBurstParticles(player.x, player.y - 20, endColor, 22, 1.3);
    },

    castArcaneShift(player, slot, skill, targetX, targetY, enemies, minions, stats, combatSystem) {
        player.faceTowards(targetX, targetY);
        player.startCast(skill.castTime, skill.name, slot, () => {
            this.blinkTowards(player, targetX, targetY, skill.range, skill.color, skill.secondaryColor, combatSystem);
            eventBus.emit('audio:play', { type: 'skillCast', slot: 'E' });

            const target = CollisionSystem.findBestHomingTarget(player.x, player.y, skill.boltRange, enemies, minions);
            if (target) {
                stats.skillsCast++;
                combatSystem.spawnHomingBolt({
                    x: player.x, y: player.y, targetEntity: target,
                    speed: skill.speed, damage: skill.damage, color: skill.secondaryColor,
                    detonatesMark: skill.detonatesMark, label: 'E'
                });
            }
        });
    },

    spawnDirectionalSkill(player, skill, targetX, targetY, combatSystem) {
        if (skill.type === 'linear_projectile' || skill.type === 'linear_wave') {
            combatSystem.spawnLinearProjectile({
                ...skill, x: player.x, y: player.y, targetX, targetY,
                isPlayerOwned: true, skillName: skill.name
            });
            return;
        }
        if (skill.type === 'ground_aoe') {
            const dx = targetX - player.x;
            const dy = targetY - player.y;
            const dist = Math.hypot(dx, dy);
            const clamped = Math.min(dist, skill.range);
            combatSystem.spawnGroundZone({
                ...skill,
                startX: player.x, startY: player.y,
                x: player.x + (dist > 1 ? (dx / dist) * clamped : 0),
                y: player.y + (dist > 1 ? (dy / dist) * clamped : 0),
                isPlayerOwned: true, skillName: skill.name
            });
            return;
        }
        if (skill.type === 'instant_laser') {
            combatSystem.spawnLaserBeam({
                ...skill, x: player.x, y: player.y, targetX, targetY,
                length: skill.range, delay: 0.14, isPlayerOwned: true, skillName: skill.name
            });
        }
    },

    tryAutoAttack({ player, targetUnit, combatSystem }) {
        if (!targetUnit || targetUnit.hp <= 0) return;
        const dist = Math.hypot(targetUnit.x - player.x, targetUnit.y - player.y);

        if (dist <= player.attackRange + targetUnit.hitboxRadius) {
            player.stopMovement();
            player.faceTowards(targetUnit.x, targetUnit.y);
            if (player.autoAttackCooldown <= 0) {
                player.autoAttackCooldown = 1 / player.getCurrentAttackSpeed();
                eventBus.emit('audio:play', { type: 'attackMoveClick' });
                combatSystem.spawnHomingBolt({
                    x: player.x, y: player.y, targetEntity: targetUnit,
                    speed: 960, damage: player.config.attackDamage || 1,
                    color: '#ffe066', detonatesMark: true, label: 'AA'
                });
            }
        } else {
            player.setMoveTarget(targetUnit.x, targetUnit.y);
            eventBus.emit('vfx:clickIndicator', { x: targetUnit.x, y: targetUnit.y, isAttackMove: true });
        }
    },

    performAttackMove({ player, targetX, targetY, enemies, minions, combatSystem, prioritizeCursor = true }) {
        eventBus.emit('vfx:clickIndicator', { x: targetX, y: targetY, isAttackMove: true });
        eventBus.emit('audio:play', { type: 'attackMoveClick' });

        const bestUnit = CollisionSystem.findBestAutoAttackTarget(
            player.x, player.y, targetX, targetY, player.attackRange, enemies, minions, prioritizeCursor
        );
        if (bestUnit) this.tryAutoAttack({ player, targetUnit: bestUnit, combatSystem });
        else player.setMoveTarget(targetX, targetY);
    }
};
