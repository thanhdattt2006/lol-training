/**
 * Hệ thống Toán học Va chạm 2.5D & Bụi Cỏ (Stateless Collision Helpers).
 */

import { BUSH_ZONES, WORLD } from '../config/constants.js';

export const CollisionSystem = {
    /**
     * Kiểm tra tọa độ (x, y) có nằm trong 1 trong 2 Bụi Cỏ Bờ Sông hay không.
     */
    isPointInBush(x, y) {
        for (let i = 0; i < BUSH_ZONES.length; i++) {
            const b = BUSH_ZONES[i];
            const dx = x - b.x;
            const dy = y - b.y;
            const cos = Math.cos(-b.angle);
            const sin = Math.sin(-b.angle);
            const lx = dx * cos - dy * sin;
            const ly = dx * sin + dy * cos;
            if ((lx * lx) / (b.rx * b.rx) + (ly * ly) / (b.ry * b.ry) <= 1.0) {
                return true;
            }
        }
        return false;
    },

    /**
     * Giới hạn tọa độ bên trong vòng tròn elip của Đường Giữa.
     */
    clampToArena(x, y, padding = 24) {
        const rx = WORLD.ARENA_RX - padding;
        const ry = WORLD.ARENA_RY - padding;
        const norm = Math.hypot(x / rx, y / ry);
        if (norm > 1) {
            return { x: x / norm, y: y / norm };
        }
        return { x, y };
    },

    /**
     * Khoảng cách ngắn nhất từ điểm (px, py) tới đoạn thẳng Laser.
     */
    pointToSegmentDist(px, py, ax, ay, dirX, dirY, length) {
        const vx = px - ax;
        const vy = py - ay;
        const proj = Math.max(0, Math.min(length, vx * dirX + vy * dirY));
        const cx = ax + dirX * proj;
        const cy = ay + dirY * proj;
        return Math.hypot(px - cx, py - cy);
    },

    isCircleHit(ax, ay, ar, bx, by, br) {
        return Math.hypot(ax - bx, ay - by) <= ar + br;
    },

    /**
     * Shortest distance from point (px, py) to segment (x1, y1) -> (x2, y2).
     * Prevents fast thin projectiles (e.g. Nidalee Q 20px) from tunneling at 30 FPS.
     */
    pointToSegmentPointsDist(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
        return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
    },

    sweptCircleHit(x1, y1, x2, y2, r1, cx, cy, r2) {
        return this.pointToSegmentPointsDist(cx, cy, x1, y1, x2, y2) <= r1 + r2;
    },

    /**
     * Tìm đơn vị địch (ưu tiên Tướng rồi đến Lính) nằm dưới con trỏ chuột.
     */
    findHoveredUnit(worldX, worldY, enemies, minions) {
        for (let i = 0; i < enemies.length; i++) {
            const bot = enemies[i];
            if (bot.hp <= 0) continue;
            if (Math.hypot(worldX - bot.x, worldY - (bot.y - 20)) <= bot.hitboxRadius + 24) {
                return bot;
            }
        }
        for (let i = 0; i < minions.length; i++) {
            const m = minions[i];
            if (m.hp <= 0) continue;
            if (Math.hypot(worldX - m.x, worldY - (m.y - 14)) <= m.hitboxRadius + 18) {
                return m;
            }
        }
        return null;
    },

    /**
     * Tìm mục tiêu trong tầm Đánh thường (Attack Move): gần con trỏ nhất hoặc gần tướng nhất.
     */
    findBestAutoAttackTarget(originX, originY, cursorX, cursorY, attackRange, enemies, minions, prioritizeCursor = true) {
        let bestUnit = null;
        let bestDist = Infinity;

        const checkList = (list) => {
            for (let i = 0; i < list.length; i++) {
                const u = list[i];
                if (u.hp <= 0) continue;
                const dOrigin = Math.hypot(u.x - originX, u.y - originY);
                if (dOrigin <= attackRange + u.hitboxRadius + 30) {
                    const metric = prioritizeCursor ? Math.hypot(u.x - cursorX, u.y - cursorY) : dOrigin;
                    if (metric < bestDist) {
                        bestDist = metric;
                        bestUnit = u;
                    }
                }
            }
        };

        checkList(enemies);
        checkList(minions);
        return bestUnit;
    },

    /**
     * Chọn mục tiêu cho tia năng lượng Ezreal E: ưu tiên dấu ấn W -> Tướng -> Lính gần nhất.
     */
    findBestHomingTarget(originX, originY, boltRange, enemies, minions) {
        let chosen = null;
        let bestScore = Infinity;

        const evaluate = (list) => {
            for (let i = 0; i < list.length; i++) {
                const t = list[i];
                if (t.hp <= 0) continue;
                const d = Math.hypot(t.x - originX, t.y - originY);
                if (d > boltRange) continue;

                let priority = d;
                if (t.markedTimer > 0) priority -= 5000;
                else if (!t.isMinion) priority -= 1000;

                if (priority < bestScore) {
                    bestScore = priority;
                    chosen = t;
                }
            }
        };

        evaluate(enemies);
        evaluate(minions);
        return chosen;
    }
};
