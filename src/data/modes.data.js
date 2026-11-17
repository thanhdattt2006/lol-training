/**
 * Cấu hình 3 chế độ luyện tập: Tập Né Chiêu, Tập Xài Skill và Thực Chiến Đường Giữa.
 */

export const MODES = Object.freeze({
    dodge: {
        id: 'dodge',
        name: 'Tập Né Chiêu',
        shortName: 'Né Chiêu',
        badge: 'CHẾ ĐỘ 1',
        summary: 'Chỉ né kỹ năng địch • Dùng E & D/F',
        allowPlayerOffensiveSkills: false,
        allowMobilitySkills: true,
        spawnEnemyHazards: true,
        spawnTargetBots: false,
        spawnMinions: false
    },
    skill: {
        id: 'skill',
        name: 'Tập Xài Skill',
        shortName: 'Xài Skill',
        badge: 'CHẾ ĐỘ 2',
        summary: 'Tập bắn Tướng (5 HP) & Lính (3-4 HP)',
        allowPlayerOffensiveSkills: true,
        allowMobilitySkills: true,
        spawnEnemyHazards: false,
        spawnTargetBots: true,
        spawnMinions: true
    },
    both: {
        id: 'both',
        name: 'Thực Chiến Mid',
        shortName: 'Thực Chiến',
        badge: 'CHẾ ĐỘ 3',
        summary: 'Vừa Né Chiêu + Dọn Lính + Hạ Tướng',
        allowPlayerOffensiveSkills: true,
        allowMobilitySkills: true,
        spawnEnemyHazards: true,
        spawnTargetBots: true,
        spawnMinions: true
    }
});

export function getModeConfig(modeId) {
    return MODES[modeId] || MODES.both;
}

export function getAllModes() {
    return Object.values(MODES);
}
