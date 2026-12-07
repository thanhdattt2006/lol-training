/**
 * Executes Phase 17 champion-specific skills (Ahri Q/W/R, Yasuo Q/W/E/R, Zed Q/W/E/R)
 * while keeping SkillCastSystem compact (< 220 lines).
 */
import { eventBus } from '../core/EventBus.js';
import { CollisionSystem } from './CollisionSystem.js';
import { CombatResolver } from './CombatResolver.js';
import { SpecialSkillSystem } from './SpecialSkillSystem.js';

export const ExtraSkillExecutor = {
    canHandle(skill) {
        return new Set([
            'boomerang_damage', 'speed_homing_burst', 'multi_dash_homing',
            'yasuo_q', 'wind_wall', 'dash_damage', 'blink_burst',
            'zed_q', 'shadow_clone', 'aoe_slash'
        ]).has(skill?.type);
    },

    execute({ player, slot, skill, targetX, targetY, enemies, minions, stats, combatSystem, blinkTowards }) {
        const allTargets = [...(enemies || []), ...(minions || [])];

        if (skill.type === 'boomerang_damage') {
            player.faceTowards(targetX, targetY);
            stats.skillsCast++;
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            player.startCast(skill.castTime, skill.name, slot, () => {
                SpecialSkillSystem.spawnDamageBoomerang(combatSystem, player, targetX, targetY, skill);
            });
            return true;
        }

        if (skill.type === 'speed_homing_burst') {
            player.applySpeedBoost(skill.speedBoost || 0.35, skill.boostDuration || 1.5);
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            combatSystem.spawnBurstParticles(player.x, player.y - 24, skill.color, 14, 1.0);
            const target = CollisionSystem.findBestHomingTarget(player.x, player.y, skill.range, enemies, minions);
            if (target) {
                stats.skillsCast++;
                combatSystem.spawnHomingBolt({
                    x: player.x, y: player.y, targetEntity: target, speed: skill.speed,
                    damage: skill.damage, color: skill.color, detonatesMark: true, label: 'E'
                });
            }
            return true;
        }

        if (skill.type === 'multi_dash_homing') {
            player.faceTowards(targetX, targetY);
            const charges = player.rChargesLeft > 0 ? player.rChargesLeft : (skill.maxCharges || 3);
            const remaining = charges - 1;
            player.rChargesLeft = remaining;
            player.rChargeTimer = remaining > 0 ? (skill.chargeWindow || 8.0) : 0;
            player.cooldowns[slot] = remaining > 0 ? 0.45 : skill.cooldown;
            player.maxCooldowns[slot] = remaining > 0 ? 0.45 : skill.cooldown;

            blinkTowards(player, targetX, targetY, skill.range, skill.color, skill.secondaryColor, combatSystem);
            eventBus.emit('audio:play', { type: 'flash' });
            eventBus.emit('floatingText', {
                x: player.x, y: player.y - 54,
                text: remaining > 0 ? `PHI HỒ (còn ${remaining})` : 'PHI HỒ!', color: '#80ffdb', isBig: false
            });
            const target = CollisionSystem.findBestHomingTarget(player.x, player.y, skill.boltRange, enemies, minions);
            if (target) {
                stats.skillsCast++;
                combatSystem.spawnHomingBolt({
                    x: player.x, y: player.y, targetEntity: target, speed: skill.speed,
                    damage: skill.damage, color: skill.color, detonatesMark: true, label: 'E'
                });
            }
            return true;
        }

        if (skill.type === 'yasuo_q') {
            player.faceTowards(targetX, targetY);
            stats.skillsCast++;
            const isTornado = (player.qStacks || 0) >= 2;
            player.qStacks = isTornado ? 0 : (player.qStacks || 0) + 1;
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            player.startCast(skill.castTime, isTornado ? 'Lốc Xoáy' : skill.name, slot, () => {
                combatSystem.spawnLinearProjectile({
                    ...skill, x: player.x, y: player.y, targetX, targetY,
                    range: isTornado ? skill.tornadoRange : skill.range,
                    speed: isTornado ? skill.tornadoSpeed : skill.speed,
                    radius: isTornado ? skill.tornadoRadius : skill.radius,
                    rootDuration: isTornado ? skill.tornadoRoot : 0,
                    color: isTornado ? '#00f2ff' : skill.color,
                    isPlayerOwned: true, skillName: isTornado ? 'Lốc Xoáy' : skill.name
                });
            });
            return true;
        }

        if (skill.type === 'wind_wall') {
            player.faceTowards(targetX, targetY);
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            player.startCast(skill.castTime, skill.name, slot, () => {
                SpecialSkillSystem.spawnWindWall(combatSystem, player, targetX, targetY, skill);
            });
            return true;
        }

        if (skill.type === 'dash_damage') {
            player.faceTowards(targetX, targetY);
            blinkTowards(player, targetX, targetY, skill.range, skill.color, skill.secondaryColor, combatSystem);
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            const hit = CollisionSystem.findBestHomingTarget(player.x, player.y, skill.hitRadius || 95, enemies, minions);
            if (hit) {
                stats.skillsCast++;
                CombatResolver.resolvePlayerHit(skill, hit, { player, stats, waveSystem: combatSystem.waveSystem, combatSystem });
            }
            return true;
        }

        if (skill.type === 'blink_burst') {
            const target = CollisionSystem.findBestHomingTarget(player.x, player.y, skill.range, enemies, []);
            if (!target) {
                player.cooldowns[slot] = 0;
                eventBus.emit('floatingText', { x: player.x, y: player.y - 54, text: 'CẦN TƯỚNG ĐỊCH TRONG TẦM!', color: '#ff9f1c', isBig: false });
                return false;
            }
            if (skill.leaveShadow) SpecialSkillSystem.spawnShadowClone(combatSystem, player, player.x, player.y, { range: 10, duration: 5.0, recastSlot: 'W' });
            stats.skillsCast++;
            blinkTowards(player, target.x, target.y, skill.range, skill.color, skill.secondaryColor, combatSystem);
            eventBus.emit('audio:play', { type: 'skillCast', slot: 'R' });
            CombatResolver.resolvePlayerHit(skill, target, { player, stats, waveSystem: combatSystem.waveSystem, combatSystem });
            return true;
        }

        if (skill.type === 'zed_q') {
            player.faceTowards(targetX, targetY);
            stats.skillsCast++;
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            player.startCast(skill.castTime, skill.name, slot, () => {
                combatSystem.spawnLinearProjectile({ ...skill, x: player.x, y: player.y, targetX, targetY, isPlayerOwned: true, skillName: skill.name });
                const sc = combatSystem.shadowClone;
                if (sc) {
                    combatSystem.spawnLinearProjectile({ ...skill, x: sc.x, y: sc.y, targetX, targetY, isPlayerOwned: true, skillName: 'Phi Tiêu Phân Thân' });
                }
            });
            return true;
        }

        if (skill.type === 'shadow_clone') {
            player.faceTowards(targetX, targetY);
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            SpecialSkillSystem.spawnShadowClone(combatSystem, player, targetX, targetY, skill);
            return true;
        }

        if (skill.type === 'aoe_slash') {
            stats.skillsCast++;
            eventBus.emit('audio:play', { type: 'skillCast', slot });
            const origins = [{ x: player.x, y: player.y }];
            if (combatSystem.shadowClone) origins.push(combatSystem.shadowClone);
            const hitSet = new Set();
            for (const o of origins) {
                combatSystem.spawnBurstParticles(o.x, o.y - 22, skill.color, 18, 1.2);
                for (const t of allTargets) {
                    if (t.hp <= 0 || hitSet.has(t)) continue;
                    if (Math.hypot(t.x - o.x, t.y - o.y) <= skill.radius + t.hitboxRadius) {
                        hitSet.add(t);
                        if (skill.slowMultiplier) t.applySlow(skill.slowMultiplier, 1.5);
                        CombatResolver.resolvePlayerHit(skill, t, { player, stats, waveSystem: combatSystem.waveSystem, combatSystem });
                    }
                }
            }
            return true;
        }
        return false;
    }
};
