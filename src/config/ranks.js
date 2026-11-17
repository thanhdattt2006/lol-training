/**
 * Hệ thống bậc Rank đánh giá kỹ năng từ Sắt Đoàn tới Thách Đấu
 * kèm huy hiệu PNG nền trong suốt trong src/assets/rank/.
 */

export const RANKS = Object.freeze([
    { id: 'iron',        name: 'Sắt Đoàn',    minScore: 0,     color: '#8c827a', badge: 'I',  iconUrl: './src/assets/rank/iron.png' },
    { id: 'bronze',      name: 'Đồng Đoàn',   minScore: 300,   color: '#cd7f32', badge: 'B',  iconUrl: './src/assets/rank/bronze.png' },
    { id: 'silver',      name: 'Bạc Đoàn',    minScore: 700,   color: '#c0ced9', badge: 'S',  iconUrl: './src/assets/rank/silver.png' },
    { id: 'gold',        name: 'Vàng Đoàn',   minScore: 1300,  color: '#f1c40f', badge: 'G',  iconUrl: './src/assets/rank/gold.png' },
    { id: 'platinum',    name: 'Bạch Kim',    minScore: 2100,  color: '#2ecc71', badge: 'P',  iconUrl: './src/assets/rank/platinum.png' },
    { id: 'emerald',     name: 'Lục Bảo',     minScore: 3200,  color: '#00d68f', badge: 'E',  iconUrl: './src/assets/rank/emerald.png' },
    { id: 'diamond',     name: 'Kim Cương',   minScore: 4600,  color: '#54a0ff', badge: 'D',  iconUrl: './src/assets/rank/diamond.png' },
    { id: 'master',      name: 'Cao Thủ',     minScore: 6400,  color: '#c56cf0', badge: 'M',  iconUrl: './src/assets/rank/master.png' },
    { id: 'grandmaster', name: 'Đại Cao Thủ', minScore: 8600,  color: '#ff4d4d', badge: 'GM', iconUrl: './src/assets/rank/grand-master.png' },
    { id: 'challenger',  name: 'Thách Đấu',   minScore: 11500, color: '#00f2ff', badge: 'C',  iconUrl: './src/assets/rank/challenger.png' }
]);

/**
 * Trả về bậc Rank cao nhất tương ứng với điểm số hiện tại.
 * @param {number} score
 */
export function getRankByScore(score) {
    let current = RANKS[0];
    for (let i = 0; i < RANKS.length; i++) {
        if (score >= RANKS[i].minScore) {
            current = RANKS[i];
        }
    }
    return current;
}
