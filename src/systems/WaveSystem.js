/**
 * Hệ thống Quản lý Đợt Lính (3 Cận Chiến 4 HP + 3 Đánh Xa 3 HP),
 * 5 Tướng Vòng Ngoài và Hồi Sinh Tướng Mục Tiêu (Yasuo <-> Zed 5 HP).
 */

import { UNIT_HP, WORLD } from '../config/constants.js';
import { eventBus } from '../core/EventBus.js';
import { getChampionConfig, LANE_TARGET_VARIANTS } from '../data/champions.data.js';
import { PERIMETER_CASTER_ORDER } from '../data/perimeterCasters.data.js';
import { Champion } from '../entities/Champion.js';
import { Minion } from '../entities/Minion.js';
import { PerimeterCaster } from '../entities/PerimeterCaster.js';
import { CollisionSystem } from './CollisionSystem.js';

export class WaveSystem {
    constructor() {
        this.waveRespawnTimer = 0;
        this.waveLevel = 1;
        this.nextMinionType = 'melee';
    }

    reset() {
        this.waveRespawnTimer = 0;
        this.waveLevel = 1;
        this.nextMinionType = 'melee';
    }

    createPerimeterCasters() {
        const casters = [];
        const total = PERIMETER_CASTER_ORDER.length;
        for (let i = 0; i < total; i++) {
            const startAngle = (i * Math.PI * 2) / total;
            const orbitDir = i % 2 === 0 ? 1 : -1;
            const caster = new PerimeterCaster(PERIMETER_CASTER_ORDER[i], startAngle, orbitDir);
            caster.isInBush = CollisionSystem.isPointInBush(caster.x, caster.y);
            casters.push(caster);
        }
        return casters;
    }

    /**
     * Chỉ sinh duy nhất 1 Lính tại 1 thời điểm (luân phiên Cận Chiến 4 HP <-> Đánh Xa 3 HP)
     * ở vị trí thoáng trong vùng di chuyển mở rộng, tránh chồng lên người chơi.
     */
    createSingleMinion(avoidX = -120, avoidY = 120) {
        const type = this.nextMinionType;
        this.nextMinionType = type === 'melee' ? 'caster' : 'melee';

        const maxRx = WORLD.ARENA_RX * 0.58;
        const maxRy = WORLD.ARENA_RY * 0.55;
        let sx = 95;
        let sy = -35;
        for (let attempt = 0; attempt < 10; attempt++) {
            const angle = Math.random() * Math.PI * 2;
            const r = 0.28 + Math.random() * 0.65;
            const cx = Math.cos(angle) * maxRx * r;
            const cy = Math.sin(angle) * maxRy * r;
            if (Math.hypot(cx - avoidX, cy - avoidY) >= 180) {
                sx = cx;
                sy = cy;
                break;
            }
        }
        return [new Minion(type, sx, sy)];
    }

    createMinionWave(avoidX = -120, avoidY = 120) {
        return this.createSingleMinion(avoidX, avoidY);
    }

    createEnemyBot(x = 145, y = -110, variant = 'yasuo') {
        const baseCfg = getChampionConfig('ezreal');
        const variantMeta = LANE_TARGET_VARIANTS[variant] || LANE_TARGET_VARIANTS.yasuo;
        const bot = new Champion(baseCfg, { isPlayer: false, botVariant: variantMeta.id });
        bot.name = variantMeta.name;
        bot.portraitUrl = variantMeta.portraitUrl;
        bot.x = x;
        bot.y = y;
        bot.targetX = x;
        bot.targetY = y;
        bot.maxHp = UNIT_HP.CHAMPION;
        bot.hp = bot.maxHp;
        return bot;
    }

    update(dt, { timeSurvived, modeConfig, minions, player = null }) {
        this.waveLevel = 1 + Math.floor(timeSurvived / 30);

        if (!modeConfig?.spawnMinions) return;

        let aliveCount = 0;
        for (let i = 0; i < minions.length; i++) {
            if (minions[i].hp > 0) {
                aliveCount++;
                minions[i].update(dt);
            }
        }

        if (aliveCount === 0) {
            this.waveRespawnTimer += dt;
            if (this.waveRespawnTimer >= 1.2) {
                this.waveRespawnTimer = 0;
                const nextMinions = this.createSingleMinion(player?.x ?? -120, player?.y ?? 120);
                minions.length = 0;
                minions.push(...nextMinions);
                eventBus.emit('floatingText', {
                    x: nextMinions[0].x,
                    y: nextMinions[0].y - 44,
                    text: 'LÍNH MỚI XUẤT HIỆN!',
                    color: '#ffd166',
                    isBig: false
                });
            }
        }
    }

    handleUnitDeath(unit, { player, stats, combatSystem }) {
        if (unit.hp > 0) return;

        if (unit.isMinion) {
            stats.minionsKilled++;
            stats.score += 120;
            player.mp = Math.min(player.maxMp, player.mp + 12);
            combatSystem.spawnBurstParticles(unit.x, unit.y - 16, '#ffd166', 14, 1.0);
            eventBus.emit('floatingText', {
                x: unit.x,
                y: unit.y - 44,
                text: '+1 LÍNH (+120Đ)',
                color: '#ffd166',
                isBig: false
            });
            eventBus.emit('unit:killed', { unit, isMinion: true });
            return;
        }

        stats.botsKilled++;
        stats.score += 400;
        player.heal(1);
        player.mp = player.maxMp;
        eventBus.emit('audio:play', { type: 'killOrRankUp' });
        combatSystem.spawnBurstParticles(unit.x, unit.y - 25, '#ffd700', 26, 1.45);
        eventBus.emit('floatingText', {
            x: unit.x,
            y: unit.y - 58,
            text: 'HẠ GỤC TƯỚNG! +1 HP',
            color: '#ffd700',
            isBig: true
        });
        eventBus.emit('unit:killed', { unit, isMinion: false });

        // Hồi sinh luân phiên giữa Yasuo và Zed với chuẩn 5 HP
        const nextVariantKey = unit.botVariant === 'yasuo' ? 'zed' : 'yasuo';
        const nextMeta = LANE_TARGET_VARIANTS[nextVariantKey];
        unit.botVariant = nextMeta.id;
        unit.name = nextMeta.name;
        unit.portraitUrl = nextMeta.portraitUrl;

        unit.x = 180 + (Math.random() - 0.5) * 360;
        unit.y = -130 + (Math.random() - 0.5) * 240;
        unit.targetX = unit.x;
        unit.targetY = unit.y;
        unit.maxHp = UNIT_HP.CHAMPION;
        unit.hp = unit.maxHp;
        unit.markedTimer = 0;
        unit.rootTimer = 0;
        unit.level = Math.min(18, 1 + stats.botsKilled);
    }
}
