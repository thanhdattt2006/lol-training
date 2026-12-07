/**
 * Authentic 1:1 LoL Perimeter Caster registry (0.54x scale: 65u hitbox -> 35px):
 * Classic 5 (Lux, Morgana, Blitzcrank, Thresh, Nidalee) + Phase 17 Bosses (Pyke, Xerath, Vel'Koz).
 */

import { getChampIcon } from '../config/ddragon.js';
import { createChampionSpriteConfig } from './sprites.data.js';

export const PERIMETER_CASTER_ORDER = Object.freeze([
    'lux', 'morgana', 'blitzcrank', 'thresh', 'nidalee', 'pyke', 'xerath', 'velkoz'
]);

export const PERIMETER_CASTERS = Object.freeze({
    lux: {
        id: 'lux', name: 'Lux', portraitUrl: getChampIcon('Lux'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/lux_sheet.png', { drawHeight: 108, barOffsetY: -102 }),
        spells: [
            { slot: 'Q', name: 'Khóa Ánh Sáng', skillName: 'Lux Q', kind: 'linear', weight: 0.42, windup: 0.25, speed: 650, range: 680, radius: 38, damage: 1, rootDuration: 1.05, color: '#fff07c', secondaryColor: '#ffffff', visualStyle: 'lux_q' },
            { slot: 'E', name: 'Quả Cầu Ánh Sáng', skillName: 'Lux E', kind: 'ground_aoe', weight: 0.36, windup: 0.25, range: 650, radius: 150, travelSpeed: 650, delay: 0.55, slowMultiplier: 0.28, damage: 1, color: '#ffe66d', secondaryColor: '#ffffff' },
            { slot: 'R', name: 'Cầu Vồng Tối Thượng', skillName: 'Lux R', kind: 'instant_laser_windup', weight: 0.22, windup: 1.00, radius: 42, length: 1450, delay: 1.00, damage: 2, color: '#ff1e56', secondaryColor: '#fff5b8' }
        ]
    },
    morgana: {
        id: 'morgana', name: 'Morgana', portraitUrl: getChampIcon('Morgana'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/morgana_sheet.png', { drawHeight: 112, barOffsetY: -106 }),
        spells: [{ slot: 'Q', name: 'Khóa Bóng Tối', skillName: 'Morgana Q', kind: 'linear', weight: 1.0, windup: 0.25, speed: 650, range: 710, radius: 38, damage: 1, rootDuration: 1.25, color: '#9d4edd', secondaryColor: '#e0aaff', visualStyle: 'morgana_q' }]
    },
    blitzcrank: {
        id: 'blitzcrank', name: 'Blitzcrank', portraitUrl: getChampIcon('Blitzcrank'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/blitzcrank_sheet.png', { drawHeight: 116, barOffsetY: -110 }),
        spells: [{ slot: 'Q', name: 'Bàn Tay Hỏa Tiễn', skillName: 'Blitzcrank Q', kind: 'linear', weight: 1.0, windup: 0.25, speed: 970, range: 625, radius: 38, damage: 1, rootDuration: 0.65, pullMode: 'blitz_grab', pullSpeed: 1450, pullStopOffset: 76, color: '#ffbe0b', secondaryColor: '#fb5607', visualStyle: 'blitz_q' }]
    },
    thresh: {
        id: 'thresh', name: 'Thresh', portraitUrl: getChampIcon('Thresh'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/thresh_sheet.png', { drawHeight: 114, barOffsetY: -108 }),
        spells: [{ slot: 'Q', name: 'Án Tử', skillName: 'Thresh Q', kind: 'linear', weight: 1.0, windup: 0.50, hideAimDuringWindup: true, speed: 1020, range: 620, radius: 38, damage: 1, rootDuration: 1.35, pullMode: 'thresh_tugs', tugDuration: 1.35, tugSpeed: 315, color: '#00f5d4', secondaryColor: '#80ffdb', visualStyle: 'thresh_q' }]
    },
    nidalee: {
        id: 'nidalee', name: 'Nidalee', portraitUrl: getChampIcon('Nidalee'),
        spriteConfig: createChampionSpriteConfig('./src/assets/character/nidalee_sheet.png', { drawHeight: 110, barOffsetY: -104 }),
        spells: [{ slot: 'Q', name: 'Phóng Lao', skillName: 'Nidalee Q', kind: 'linear', weight: 1.0, windup: 0.25, speed: 700, range: 820, radius: 20, damage: 1, longRangeBonusDamage: 1, longRangeThreshold: 480, color: '#52b788', secondaryColor: '#ffd166', visualStyle: 'nidalee_q' }]
    },
    pyke: {
        id: 'pyke', name: 'Pyke', portraitUrl: getChampIcon('Pyke'),
        spriteConfig: null,
        spells: [{ slot: 'Q', name: 'Đâm Thấu Xương', skillName: 'Pyke Q', kind: 'linear', weight: 1.0, windup: 0.42, speed: 1050, range: 610, radius: 32, damage: 1, rootDuration: 0.60, pullMode: 'blitz_grab', pullSpeed: 1320, pullStopOffset: 145, color: '#2ec4b6', secondaryColor: '#cbf3f0', visualStyle: 'pyke_q' }]
    },
    xerath: {
        id: 'xerath', name: 'Xerath', portraitUrl: getChampIcon('Xerath'),
        spriteConfig: null,
        spells: [{ slot: 'Q', name: 'Xung Kích Năng Lượng', skillName: 'Xerath Q', kind: 'instant_laser_windup', weight: 1.0, windup: 0.78, delay: 0.78, length: 1100, radius: 36, damage: 1, color: '#38f3ff', secondaryColor: '#ffffff' }]
    },
    velkoz: {
        id: 'velkoz', name: "Vel'Koz", portraitUrl: getChampIcon('Velkoz'),
        spriteConfig: null,
        spells: [{ slot: 'Q', name: 'Phân Hạch Plasma', skillName: "Vel'Koz Q", kind: 'linear', weight: 1.0, windup: 0.25, speed: 720, range: 560, radius: 30, damage: 1, splitAngle: Math.PI / 2, splitRange: 440, splitSpeed: 840, color: '#d946ef', secondaryColor: '#f5d0fe', visualStyle: 'velkoz_q' }]
    }
});

export function getPerimeterCasterConfig(casterId) {
    return PERIMETER_CASTERS[casterId] || PERIMETER_CASTERS.morgana;
}

export function getInRangeCasterSpells(casterConfig, distToTarget = null) {
    const spells = casterConfig?.spells;
    if (!spells || spells.length === 0) return [];
    if (distToTarget === null || distToTarget === undefined) return spells;
    return spells.filter((s) => distToTarget <= (s.length || s.range || 650) * 0.96);
}

export function pickCasterSpell(casterConfig, distToTarget = null) {
    const spells = getInRangeCasterSpells(casterConfig, distToTarget);
    if (spells.length === 0) return null;
    if (spells.length === 1) return spells[0];

    let totalWeight = 0;
    for (let i = 0; i < spells.length; i++) totalWeight += spells[i].weight || 1;
    let roll = Math.random() * totalWeight;
    for (let i = 0; i < spells.length; i++) {
        roll -= spells[i].weight || 1;
        if (roll <= 0) return spells[i];
    }
    return spells[0];
}
