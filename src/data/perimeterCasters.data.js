/**
 * Dữ liệu Data-Driven cho 5 Tướng Địch đi tuần vòng quanh Đường Giữa:
 * Lux (Q, E, R), Morgana (Q), Blitzcrank (Q), Thresh (Q), Nidalee (Q).
 * Chỉ cần thêm entry mới vào đây là hệ thống AISystem/CombatSystem tự động hỗ trợ.
 */

import { getChampIcon } from '../config/ddragon.js';
import { createChampionSpriteConfig } from './sprites.data.js';

export const PERIMETER_CASTER_ORDER = Object.freeze([
    'lux',
    'morgana',
    'blitzcrank',
    'thresh',
    'nidalee'
]);

export const PERIMETER_CASTERS = Object.freeze({
    lux: {
        id: 'lux',
        name: 'Lux',
        portraitUrl: getChampIcon('Lux'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/lux_sheet.png', { drawHeight: 108, barOffsetY: -102 }),
        spells: [
            {
                slot: 'Q',
                name: 'Khóa Ánh Sáng',
                skillName: 'Lux Q',
                kind: 'linear',
                weight: 0.42,
                windup: 0.34,
                speed: 580,
                range: 1320,
                radius: 34,
                damage: 1,
                rootDuration: 0.85,
                color: '#fff07c',
                secondaryColor: '#ffffff',
                visualStyle: 'lux_q'
            },
            {
                slot: 'E',
                name: 'Quả Cầu Ánh Sáng',
                skillName: 'Lux E',
                kind: 'ground_aoe',
                weight: 0.36,
                windup: 0.32,
                radius: 120,
                delay: 0.85,
                damage: 1,
                color: '#ffe66d',
                secondaryColor: '#ffffff'
            },
            {
                slot: 'R',
                name: 'Cầu Vồng Tối Thượng',
                skillName: 'Lux R',
                kind: 'instant_laser_windup',
                weight: 0.22,
                windup: 0.92,
                radius: 48,
                length: 1450,
                delay: 0.92,
                damage: 2,
                color: '#ff1e56',
                secondaryColor: '#fff5b8'
            }
        ]
    },
    morgana: {
        id: 'morgana',
        name: 'Morgana',
        portraitUrl: getChampIcon('Morgana'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/morgana_sheet.png', { drawHeight: 112, barOffsetY: -106 }),
        spells: [
            {
                slot: 'Q',
                name: 'Khóa Bóng Tối',
                skillName: 'Morgana Q',
                kind: 'linear',
                weight: 1.0,
                windup: 0.36,
                speed: 540,
                range: 1320,
                radius: 40,
                damage: 1,
                rootDuration: 0.95,
                color: '#9d4edd',
                secondaryColor: '#e0aaff',
                visualStyle: 'morgana_q'
            }
        ]
    },
    blitzcrank: {
        id: 'blitzcrank',
        name: 'Blitzcrank',
        portraitUrl: getChampIcon('Blitzcrank'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/blitzcrank_sheet.png', { drawHeight: 116, barOffsetY: -110 }),
        spells: [
            {
                slot: 'Q',
                name: 'Bàn Tay Hỏa Tiễn',
                skillName: 'Blitzcrank Q',
                kind: 'linear',
                weight: 1.0,
                windup: 0.34,
                speed: 780,
                range: 1280,
                radius: 36,
                damage: 1,
                pullDistance: 190,
                color: '#ffbe0b',
                secondaryColor: '#fb5607',
                visualStyle: 'blitz_q'
            }
        ]
    },
    thresh: {
        id: 'thresh',
        name: 'Thresh',
        portraitUrl: getChampIcon('Thresh'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/thresh_sheet.png', { drawHeight: 114, barOffsetY: -108 }),
        spells: [
            {
                slot: 'Q',
                name: 'Án Tử',
                skillName: 'Thresh Q',
                kind: 'linear',
                weight: 1.0,
                windup: 0.55,
                speed: 760,
                range: 1300,
                radius: 35,
                damage: 1,
                rootDuration: 0.70,
                pullDistance: 120,
                color: '#00f5d4',
                secondaryColor: '#80ffdb',
                visualStyle: 'thresh_q'
            }
        ]
    },
    nidalee: {
        id: 'nidalee',
        name: 'Nidalee',
        portraitUrl: getChampIcon('Nidalee'),
        spells: [
            {
                slot: 'Q',
                name: 'Phóng Lao',
                skillName: 'Nidalee Q',
                kind: 'linear',
                weight: 1.0,
                windup: 0.32,
                speed: 640,
                range: 1380,
                radius: 28,
                damage: 1,
                longRangeBonusDamage: 1,
                longRangeThreshold: 640,
                color: '#52b788',
                secondaryColor: '#ffd166',
                visualStyle: 'nidalee_q'
            }
        ]
    }
});

export function getPerimeterCasterConfig(casterId) {
    return PERIMETER_CASTERS[casterId] || PERIMETER_CASTERS.morgana;
}

/**
 * Chọn ngẫu nhiên chiêu thức theo trọng số của tướng vòng ngoài.
 * @param {object} casterConfig
 */
export function pickCasterSpell(casterConfig) {
    const spells = casterConfig?.spells;
    if (!spells || spells.length === 0) return null;
    if (spells.length === 1) return spells[0];

    let totalWeight = 0;
    for (let i = 0; i < spells.length; i++) {
        totalWeight += spells[i].weight || 1;
    }

    let roll = Math.random() * totalWeight;
    for (let i = 0; i < spells.length; i++) {
        roll -= spells[i].weight || 1;
        if (roll <= 0) return spells[i];
    }
    return spells[0];
}
