/**
 * Dữ liệu Phép Bổ Trợ (D & F) có thể tùy chọn ngay tại Màn hình Bắt đầu.
 */

import { getSpellIcon } from '../config/ddragon.js';

export const SUMMONER_SPELLS = Object.freeze({
    summoner_flash: {
        id: 'summoner_flash',
        name: 'Tốc Biến',
        shortDesc: 'Biến tức thì 400u',
        iconUrl: getSpellIcon('SummonerFlash.png'),
        type: 'instant_blink',
        cooldown: 14.0,
        manaCost: 0,
        castTime: 0,
        range: 265,
        color: '#ffe64d',
        description: 'Dịch chuyển tức thời về phía con trỏ chuột.'
    },
    summoner_heal: {
        id: 'summoner_heal',
        name: 'Hồi Máu',
        shortDesc: 'Hồi +2 HP & Chạy nhanh',
        iconUrl: getSpellIcon('SummonerHeal.png'),
        type: 'heal_haste',
        cooldown: 16.0,
        manaCost: 0,
        castTime: 0,
        range: 0,
        healAmount: 2,
        speedBoost: 0.30,
        boostDuration: 2.5,
        color: '#3dff8b',
        description: 'Hồi lập tức +2 HP và tăng 30% tốc chạy trong 2.5s.'
    },
    summoner_ghost: {
        id: 'summoner_ghost',
        name: 'Tốc Hành',
        shortDesc: '+45% Tốc chạy 5s',
        iconUrl: getSpellIcon('SummonerHaste.png'),
        type: 'heal_haste',
        cooldown: 15.0,
        manaCost: 0,
        castTime: 0,
        range: 0,
        healAmount: 0,
        speedBoost: 0.45,
        boostDuration: 5.0,
        color: '#00f2ff',
        description: 'Tăng 45% tốc độ di chuyển trong 5 giây để lách chiêu.'
    },
    summoner_barrier: {
        id: 'summoner_barrier',
        name: 'Lá Chắn',
        shortDesc: '+2 Ô Giáp Ảo',
        iconUrl: getSpellIcon('SummonerBarrier.png'),
        type: 'shield_buff',
        cooldown: 15.0,
        manaCost: 0,
        castTime: 0,
        range: 0,
        shieldAmount: 2,
        shieldDuration: 3.5,
        color: '#ffd166',
        description: 'Tạo +2 Ô Giáp Ảo bảo vệ bản thân trong 3.5 giây.'
    },
    summoner_cleanse: {
        id: 'summoner_cleanse',
        name: 'Thanh Tẩy',
        shortDesc: 'Giải Trói & Kháng CC',
        iconUrl: getSpellIcon('SummonerBoost.png'),
        type: 'cleanse',
        cooldown: 14.0,
        manaCost: 0,
        castTime: 0,
        range: 0,
        ccImmuneDuration: 1.8,
        speedBoost: 0.25,
        boostDuration: 1.4,
        color: '#7bf1ff',
        description: 'Giải lập tức khống chế (Trói), miễn nhiễm CC 1.8s và tăng 25% tốc chạy.'
    }
});

export function getSummonerSpellConfig(spellId) {
    return SUMMONER_SPELLS[spellId] || SUMMONER_SPELLS.summoner_flash;
}

export function getAllSummonerSpells() {
    return Object.values(SUMMONER_SPELLS);
}
