/**
 * Cấu hình 3 chế độ luyện tập: Tập Né Chiêu, Tập Xài Skill và Thực Chiến Đường Giữa.
 */

export const MODES = Object.freeze({
    dodge: {
        id: 'dodge',
        name: 'Tập Né Chiêu',
        shortName: 'Né Chiêu',
        subtitle: '1V5 PHẢN XẠ',
        badge: 'CHẾ ĐỘ 1',
        summary: 'Chỉ né kỹ năng địch • Dùng E & D/F',
        description: 'Tập trung hoàn toàn vào di chuyển và phản xạ né chiêu định hướng từ 5 tướng đi tuần xung quanh Đường Giữa.',
        rules: Object.freeze([
            'Mở khóa kỹ năng cơ động E cùng phép D & F (hỗ trợ Thanh Tẩy)',
            '5 tướng rìa sông ẩn hiện linh hoạt trong 2 Bụi Cỏ Bờ Sông',
            'Cường độ tự tăng dần từ Cấp 1 → Cấp 10 kèm chống Chain-CC'
        ]),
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
        subtitle: '1 LÍNH • 1 TƯỚNG',
        badge: 'CHẾ ĐỘ 2',
        summary: 'Tập bắn Tướng (5 HP) & Lính (3-4 HP)',
        description: 'Luyện cảm giác tung chiêu định hướng, canh tầm đánh thường và kích nổ combo W trên sân Đường Giữa mở rộng.',
        rules: Object.freeze([
            'Xuất hiện 1 Lính (3–4 HP) và 1 Tướng mục tiêu Yasuo / Zed (5 HP)',
            'Không có đạn quấy rối từ 5 bot rìa — tập trung độ chuẩn xác',
            'Tướng địch chủ động jiggle-step và lách ngang 90° theo cường độ'
        ]),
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
        subtitle: 'ĐƯỜNG GIỮA',
        badge: 'CHẾ ĐỘ 3',
        summary: 'Vừa Né Chiêu + Dọn Lính + Hạ Tướng',
        description: 'Chế độ luyện tập toàn diện nhất: kết hợp né chiêu từ 5 tướng vòng ngoài, dọn từng lính và hạ gục tướng đối phương.',
        rules: Object.freeze([
            '1 Lính + 1 Tướng mục tiêu + 5 Tướng địch tuần tra Bụi Cỏ',
            'Hạ gục Tướng mục tiêu hồi lập tức +1 HP và đầy năng lượng',
            'Cường độ tăng dần tự động (Cấp 1 → Cấp 10) với cơ chế chống Chain-CC'
        ]),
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
