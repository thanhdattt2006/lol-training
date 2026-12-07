/**
 * Cấu hình 4 chế độ luyện tập: Tập Né Chiêu, Tập Xài Skill, Thực Chiến Mid & Flash-Only Drill.
 */

export const MODES = Object.freeze({
    dodge: {
        id: 'dodge', name: 'Tập Né Chiêu', shortName: 'Né Chiêu', subtitle: '1V8 PHẢN XẠ', badge: 'CHẾ ĐỘ 1',
        summary: 'Chỉ né kỹ năng địch • Dùng E & D/F',
        description: 'Tập trung hoàn toàn vào di chuyển và phản xạ né chiêu định hướng từ 8 tướng đi tuần xung quanh Đường Giữa.',
        rules: Object.freeze([
            'Mở khóa kỹ năng cơ động E cùng phép D & F (hỗ trợ Thanh Tẩy)',
            '8 tướng rìa sông (gồm Pyke, Xerath, Vel\'Koz) ẩn hiện trong 2 Bụi Cỏ',
            'Cường độ tự tăng dần theo số chiêu bot tung ra (Cấp 1 → Cấp 10)'
        ]),
        allowPlayerOffensiveSkills: false, allowMobilitySkills: true, lockMovement: false,
        spawnEnemyHazards: true, spawnTargetBots: false, spawnMinions: false
    },
    skill: {
        id: 'skill', name: 'Tập Xài Skill', shortName: 'Xài Skill', subtitle: '1 LÍNH • 1 TƯỚNG', badge: 'CHẾ ĐỘ 2',
        summary: 'Tập bắn Tướng (5 HP) & Lính (3-4 HP)',
        description: 'Luyện cảm giác tung chiêu định hướng, canh tầm đánh thường và combo bộ chiêu 5 tướng Đường Giữa.',
        rules: Object.freeze([
            'Xuất hiện 1 Lính (3–4 HP) và 1 Tướng mục tiêu Yasuo / Zed (5 HP)',
            'Không có đạn quấy rối từ bot rìa — tập trung độ chuẩn xác combo',
            'Tướng địch chủ động jiggle-step và lách ngang 90° theo số chiêu đã tung'
        ]),
        allowPlayerOffensiveSkills: true, allowMobilitySkills: true, lockMovement: false,
        spawnEnemyHazards: false, spawnTargetBots: true, spawnMinions: true
    },
    both: {
        id: 'both', name: 'Thực Chiến Mid', shortName: 'Thực Chiến', subtitle: 'ĐƯỜNG GIỮA', badge: 'CHẾ ĐỘ 3',
        summary: 'Vừa Né Chiêu + Dọn Lính + Hạ Tướng',
        description: 'Chế độ luyện tập toàn diện nhất: kết hợp né chiêu từ 8 tướng vòng ngoài, dọn từng lính và hạ gục tướng đối phương.',
        rules: Object.freeze([
            '1 Lính + 1 Tướng mục tiêu + 8 Tướng địch tuần tra Bụi Cỏ Bờ Sông',
            'Hạ gục Tướng mục tiêu hồi lập tức +1 HP và đầy năng lượng',
            'Cường độ tăng dần theo số chiêu bot tung kèm chống Chain-CC'
        ]),
        allowPlayerOffensiveSkills: true, allowMobilitySkills: true, lockMovement: false,
        spawnEnemyHazards: true, spawnTargetBots: true, spawnMinions: true
    },
    flash_drill: {
        id: 'flash_drill', name: 'Flash-Only Drill', shortName: 'Flash Drill', subtitle: 'PHẢN XẠ MS', badge: 'CHẾ ĐỘ 4',
        summary: 'Khóa đi bộ • Luyện phản xạ Tốc Biến',
        description: 'Khóa hoàn toàn chuột phải di chuyển — chỉ dùng Tốc Biến (D/F hồi chiêu nhanh 3.0s) để né đạn và đo thời gian phản xạ (ms).',
        rules: Object.freeze([
            'Khóa di chuyển chuột phải — bắt buộc né bằng Tốc Biến (D/F)',
            'Giảm hồi chiêu Tốc Biến xuống 3.0s để luyện phản xạ liên tục',
            'Đo chính xác Thời gian phản xạ trung bình (ms) sau trận đấu'
        ]),
        allowPlayerOffensiveSkills: false, allowMobilitySkills: false, lockMovement: true,
        flashCooldownOverride: 3.0,
        spawnEnemyHazards: true, spawnTargetBots: false, spawnMinions: false
    }
});

export function getModeConfig(modeId) {
    return MODES[modeId] || MODES.both;
}

export function getAllModes() {
    return Object.values(MODES);
}
