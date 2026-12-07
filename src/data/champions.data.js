/**
 * Dữ liệu Tướng người chơi (chuẩn 5 HP) và các biến thể Tướng mục tiêu AI trên Đường Giữa.
 */

import { UNIT_HP } from '../config/constants.js';
import {
  getChampIcon,
  getPassiveIcon,
  getSplashArt,
} from '../config/ddragon.js';
import { createChampionSpriteConfig } from './sprites.data.js';

export const CHAMPIONS = Object.freeze({
  ezreal: {
    id: 'ezreal',
    name: 'Ezreal',
    title: 'Nhà Thám Hiểm',
    portraitUrl: getChampIcon('Ezreal'),
    splashUrl: getSplashArt('Ezreal', 0),
    spriteConfig: {
      sheetUrl: './src/assets/character/ezreal_sheet.png',
      url: './src/assets/character/ezreal.png',
      cellWidth: 400,
      cellHeight: 400,
      cols: 4,
      rows: 4,
      frameCount: 16,
      animations: {
        idle: [0, 1, 2, 3, 2, 1],
        walk: [4, 5, 6, 7],
        cast: [8, 9, 10, 11],
        ult: [12, 13, 14, 15],
      },
      crop: { sx: 26, sy: 32, sw: 352, sh: 456 },
      anchorX: 0.48,
      anchorY: 0.955,
      drawHeight: 112,
      barOffsetY: -108,
      gauntletOffset: { x: 25, y: -62 },
    },
    passiveName: 'Pháp Lực Gia Tăng',
    passiveIconUrl: getPassiveIcon('Ezreal_RisingSpellForce.png'),
    passiveDesc: 'Mỗi kỹ năng trúng đích cộng +10% Tốc đánh (tối đa 5 tầng = +50% trong 6s).',
    baseHp: UNIT_HP.CHAMPION,
    baseMp: 100,
    hpRegen: 0,
    mpRegen: 8.0,
    moveSpeed: 180,
    hitboxRadius: 35,
    attackRange: 360,
    attackDamage: 1,
    attackSpeed: 0.95,
    skills: {
      Q: 'ezreal_q',
      W: 'ezreal_w',
      E: 'ezreal_e',
      R: 'ezreal_r',
    },
  },
  lux: {
    id: 'lux',
    name: 'Lux',
    title: 'Tiểu Thư Ánh Sáng',
    portraitUrl: getChampIcon('Lux'),
    splashUrl: getSplashArt('Lux', 0),
    spriteConfig: createChampionSpriteConfig('./src/assets/character/lux_sheet.png'),
    passiveName: 'Chói Lòa',
    passiveIconUrl: getPassiveIcon('LuxIlluminatingFraulein.png'),
    passiveDesc: 'Kỹ năng đánh dấu mục tiêu, đòn đánh kế tiếp kích nổ +1 HP.',
    baseHp: UNIT_HP.CHAMPION,
    baseMp: 100,
    hpRegen: 0,
    mpRegen: 9.0,
    moveSpeed: 185,
    hitboxRadius: 35,
    attackRange: 360,
    attackDamage: 1,
    attackSpeed: 0.90,
    skills: {
      Q: 'lux_q',
      W: 'lux_w',
      E: 'lux_e',
      R: 'lux_r',
    },
  },
});

export const LANE_TARGET_VARIANTS = Object.freeze({
  yasuo: {
    id: 'yasuo',
    name: 'Yasuo',
    portraitUrl: getChampIcon('Yasuo'),
    spriteConfig: createChampionSpriteConfig('./src/assets/character/yasuo_sheet.png'),
  },
  zed: {
    id: 'zed',
    name: 'Zed',
    portraitUrl: getChampIcon('Zed'),
    spriteConfig: createChampionSpriteConfig('./src/assets/character/zed_sheet.png'),
  },
});

export function getChampionConfig(championId) {
  return CHAMPIONS[championId] || CHAMPIONS.ezreal;
}

export function getAllPlayableChampions() {
  return Object.values(CHAMPIONS);
}
