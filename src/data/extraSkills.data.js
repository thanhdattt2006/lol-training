/**
 * Phase 17 Playable Champion Skill Kits: Ahri, Yasuo, and Zed (3-4-5 HP system, 0.54x LoL scale).
 */
import { getSpellIcon } from '../config/ddragon.js';

export const EXTRA_SKILLS = Object.freeze({
    // --- AHRI ---
    ahri_q: {
        id: 'ahri_q', slot: 'Q', name: 'Quả Cầu Ma Thuật', dmgBadge: '1+1 HP',
        iconUrl: getSpellIcon('AhriQ.png'), type: 'boomerang_damage', visualStyle: 'ahri_q',
        cooldown: 4.5, manaCost: 20, castTime: 0.25, range: 540, speed: 950, returnSpeed: 1120,
        radius: 36, damage: 1, color: '#48bfe3', secondaryColor: '#ffffff',
        description: 'Phóng cầu ma thuật xuyên địch (1 HP lượt đi + 1 HP sát thương chuẩn lượt về).'
    },
    ahri_w: {
        id: 'ahri_w', slot: 'W', name: 'Lửa Hồ Ly', dmgBadge: '1 HP',
        iconUrl: getSpellIcon('AhriW.png'), type: 'speed_homing_burst', visualStyle: 'ahri_q',
        cooldown: 5.5, manaCost: 20, castTime: 0.05, range: 380, speed: 1050,
        damage: 1, speedBoost: 0.35, boostDuration: 1.5, detonatesMark: true,
        color: '#64dfdf', secondaryColor: '#ffffff',
        description: 'Tăng 35% tốc chạy trong 1.5s và bắn lửa hồ ly tự tìm mục tiêu (1 HP).'
    },
    ahri_e: {
        id: 'ahri_e', slot: 'E', name: 'Hôn Gió', dmgBadge: '1 HP',
        iconUrl: getSpellIcon('AhriE.png'), type: 'linear_projectile', visualStyle: 'ahri_e',
        cooldown: 6.5, manaCost: 25, castTime: 0.25, range: 560, speed: 840, radius: 34,
        damage: 1, rootDuration: 1.4, appliesMark: true, markBonusDamage: 1, markDuration: 4.5,
        color: '#ff4d9e', secondaryColor: '#ffb3d9',
        description: 'Mê hoặc mục tiêu 1.4s, gây 1 HP và đánh dấu (+1 HP khi kích nổ).'
    },
    ahri_r: {
        id: 'ahri_r', slot: 'R', name: 'Phi Hồ', dmgBadge: '1 HP ×3',
        iconUrl: getSpellIcon('AhriR.png'), type: 'multi_dash_homing', visualStyle: 'ahri_q',
        cooldown: 14.0, manaCost: 40, castTime: 0.08, range: 270, boltRange: 360, speed: 1050,
        damage: 1, maxCharges: 3, chargeWindow: 8.0, detonatesMark: true,
        color: '#80ffdb', secondaryColor: '#48bfe3',
        description: 'Lướt tối đa 3 lần trong 8s, mỗi lần bắn tia năng lượng tự tìm địch gây 1 HP.'
    },

    // --- YASUO ---
    yasuo_q: {
        id: 'yasuo_q', slot: 'Q', name: 'Bão Kiếm', dmgBadge: '1 HP',
        iconUrl: getSpellIcon('YasuoQ1Wrapper.png'), type: 'yasuo_q', visualStyle: 'ezreal_q',
        cooldown: 1.8, manaCost: 0, castTime: 0.18, range: 460, speed: 1200, radius: 30,
        tornadoRange: 640, tornadoSpeed: 840, tornadoRadius: 44, tornadoRoot: 1.0,
        damage: 1, pierceAll: true, color: '#a8dadc', secondaryColor: '#ffffff',
        description: 'Đâm kiếm xuyên địch gây 1 HP. Lần tung thứ 3 phóng Lốc Xoáy hất tung 1.0s!'
    },
    yasuo_w: {
        id: 'yasuo_w', slot: 'W', name: 'Tường Gió', dmgBadge: 'Chặn Đạn',
        iconUrl: getSpellIcon('YasuoW.png'), type: 'wind_wall', visualStyle: 'lux_w',
        cooldown: 9.0, manaCost: 0, castTime: 0.12, range: 220, wallWidth: 195, duration: 3.75,
        color: '#90e0ef', secondaryColor: '#caf0f8',
        description: 'Dựng Tường Gió trong 3.75s chặn đứng toàn bộ đạn định hướng của bot vòng ngoài.'
    },
    yasuo_e: {
        id: 'yasuo_e', slot: 'E', name: 'Quét Kiếm', dmgBadge: '1 HP',
        iconUrl: getSpellIcon('YasuoE.png'), type: 'dash_damage', visualStyle: 'ezreal_e',
        cooldown: 2.2, manaCost: 0, castTime: 0.06, range: 280, hitRadius: 95,
        damage: 1, color: '#48cae4', secondaryColor: '#ffffff',
        description: 'Lướt nhanh về hướng con trỏ chuột, chém mục tiêu ở điểm đến gây 1 HP.'
    },
    yasuo_r: {
        id: 'yasuo_r', slot: 'R', name: 'Trăn Trối', dmgBadge: '2 HP',
        iconUrl: getSpellIcon('YasuoR.png'), type: 'blink_burst', visualStyle: 'ezreal_r',
        cooldown: 13.0, manaCost: 0, castTime: 0.15, range: 620, damage: 2, rootDuration: 1.0,
        color: '#00b4d8', secondaryColor: '#ffd166',
        description: 'Biến tới sát Tướng địch trong tầm 620px, trói 1.0s và chém gây 2 HP.'
    },

    // --- ZED ---
    zed_q: {
        id: 'zed_q', slot: 'Q', name: 'Phi Tiêu Sắc Lẻm', dmgBadge: '1 HP',
        iconUrl: getSpellIcon('ZedQ.png'), type: 'zed_q', visualStyle: 'zed_q',
        cooldown: 3.2, manaCost: 20, castTime: 0.25, range: 540, speed: 1020, radius: 28,
        damage: 1, pierceAll: true, detonatesMark: true, color: '#e63946', secondaryColor: '#1d1d26',
        description: 'Ném phi tiêu xuyên địch gây 1 HP. Nếu có Phân Thân W, cả hai cùng ném!'
    },
    zed_w: {
        id: 'zed_w', slot: 'W', name: 'Phân Thân Bóng Tối', dmgBadge: 'Đổi Chỗ',
        iconUrl: getSpellIcon('ZedW.png'), type: 'shadow_clone', visualStyle: 'zed_q',
        cooldown: 8.5, manaCost: 20, castTime: 0.08, range: 420, duration: 5.0, recastSlot: 'W',
        color: '#c1121f', secondaryColor: '#ff4d6d',
        description: 'Thả Phân Thân trong 5s bắt chước Q & E. Bấm W lần 2 để hoán đổi vị trí tức thì!'
    },
    zed_e: {
        id: 'zed_e', slot: 'E', name: 'Đường Kiếm Bóng Tối', dmgBadge: '1 HP',
        iconUrl: getSpellIcon('ZedE.png'), type: 'aoe_slash', visualStyle: 'zed_q',
        cooldown: 3.8, manaCost: 15, castTime: 0.05, range: 165, radius: 165,
        damage: 1, slowMultiplier: 0.30, detonatesMark: true, color: '#ff2a55', secondaryColor: '#ffffff',
        description: 'Xoay kiếm quanh bản thân và Phân Thân W gây 1 HP & làm chậm 30%.'
    },
    zed_r: {
        id: 'zed_r', slot: 'R', name: 'Dấu Ấn Tử Thần', dmgBadge: '2+1 HP',
        iconUrl: getSpellIcon('ZedR.png'), type: 'blink_burst', visualStyle: 'zed_q',
        cooldown: 14.0, manaCost: 0, castTime: 0.18, range: 520, damage: 2,
        appliesMark: true, markBonusDamage: 1, markDuration: 4.5, leaveShadow: true,
        color: '#d90429', secondaryColor: '#ff758f',
        description: 'Biến sát Tướng địch gây 2 HP, để lại Phân Thân và gắn Dấu Ấn (+1 HP).'
    }
});
