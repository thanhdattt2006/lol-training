/**
 * Renders the bottom-right LoL Minimap with Fog-of-War bush stealth
 * (hiding perimeter casters inside river brushes).
 */
import { MAP_ASSET_PATH, WORLD } from '../config/constants.js';
import { assetLoader } from '../core/AssetLoader.js';

export class MinimapRenderer {
    constructor(canvasEl = null) {
        this.canvas = canvasEl;
        this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    }

    init() {
        if (!this.canvas && typeof document !== 'undefined') {
            this.canvas = document.getElementById('minimap-canvas');
            this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        }
    }

    render({ player, enemies = [], minions = [], perimeterCasters = [] }) {
        if (!this.canvas || !this.ctx || !player) return;
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        const mapImg = assetLoader.getImage(MAP_ASSET_PATH);
        if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) {
            ctx.drawImage(mapImg, 0, 0, w, h);
        } else {
            ctx.fillStyle = '#0c1817';
            ctx.fillRect(0, 0, w, h);
        }

        const scaleX = (w * 0.42) / WORLD.PATROL_RX;
        const scaleY = (h * 0.42) / WORLD.PATROL_RY;
        const cx = w / 2;
        const cy = h / 2;

        // 5 Tướng Vòng Ngoài (Ẩn khỏi Minimap khi bước vào bụi cỏ - chuẩn Fog of War!)
        for (const pc of perimeterCasters) {
            if (pc.isInBush) continue;
            ctx.fillStyle = '#ffbe0b';
            ctx.beginPath();
            ctx.arc(cx + pc.x * scaleX, cy + pc.y * scaleY, 3.8, 0, Math.PI * 2);
            ctx.fill();
        }

        // Lính Đường Giữa
        ctx.fillStyle = '#ff6b6b';
        for (const m of minions) {
            if (m.hp <= 0) continue;
            ctx.beginPath();
            ctx.arc(cx + m.x * scaleX, cy + m.y * scaleY, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Tướng Mục Tiêu Đường Giữa (Yasuo / Zed)
        for (const bot of enemies) {
            if (bot.hp <= 0) continue;
            ctx.fillStyle = '#ff2a55';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(cx + bot.x * scaleX, cy + bot.y * scaleY, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Tướng Người Chơi
        ctx.fillStyle = '#00f2ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx + player.x * scaleX, cy + player.y * scaleY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }
}
