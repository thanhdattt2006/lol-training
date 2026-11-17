/**
 * Renders the cropped Summoner's Rift Mid-Lane terrain, arena/patrol rings,
 * river brush overlays with swaying blades, pooled bush-rustle leaves,
 * and pooled right-click movement markers.
 */
import { BUSH_ZONES, ISO_Y_SCALE, MAP_ASSET_PATH, MAP_CROP, WORLD } from '../config/constants.js';
import { assetLoader } from '../core/AssetLoader.js';
import { eventBus } from '../core/EventBus.js';
import { ObjectPool } from '../core/ObjectPool.js';

export class MapRenderer {
    constructor() {
        this.clickIndicators = [];
        this.grassRustles = [];
        this.clickPool = new ObjectPool(() => ({ x: 0, y: 0, isAttackMove: false, age: 0, maxAge: 0.32 }), null, 8, 32);
        this.rustlePool = new ObjectPool(() => ({ x: 0, y: 0, vx: 0, vy: 0, age: 0, maxAge: 0.42 }), null, 24, 128);
        this._onClick = (p) => p && this.spawnClickIndicator(p.x, p.y, Boolean(p.isAttackMove));
        this._onRustle = (p) => p && this.spawnBushRustle(p.x, p.y);
        this._bound = false;
    }

    init() {
        assetLoader.getImage(MAP_ASSET_PATH);
        if (!this._bound) {
            eventBus.on('vfx:clickIndicator', this._onClick);
            eventBus.on('bush:rustle', this._onRustle);
            this._bound = true;
        }
        this.clear();
    }

    destroy() {
        if (this._bound) {
            eventBus.off('vfx:clickIndicator', this._onClick);
            eventBus.off('bush:rustle', this._onRustle);
            this._bound = false;
        }
        this.clear();
    }

    clear() {
        this.clickPool.releaseAll(this.clickIndicators);
        this.rustlePool.releaseAll(this.grassRustles);
    }

    spawnClickIndicator(x, y, isAttackMove = false) {
        const ind = this.clickPool.acquire();
        ind.x = x;
        ind.y = y;
        ind.isAttackMove = isAttackMove;
        ind.age = 0;
        ind.maxAge = 0.32;
        this.clickIndicators.push(ind);
    }

    spawnBushRustle(x, y) {
        for (let i = 0; i < 8; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 25 + Math.random() * 45;
            const gr = this.rustlePool.acquire();
            gr.x = x + (Math.random() - 0.5) * 20;
            gr.y = y + (Math.random() - 0.5) * 14;
            gr.vx = Math.cos(angle) * spd;
            gr.vy = Math.sin(angle) * spd - 20;
            gr.age = 0;
            gr.maxAge = 0.42 + Math.random() * 0.2;
            this.grassRustles.push(gr);
        }
    }

    update(dt) {
        for (let i = this.clickIndicators.length - 1; i >= 0; i--) {
            const ind = this.clickIndicators[i];
            ind.age += dt;
            if (ind.age >= ind.maxAge) {
                this.clickPool.release(ind);
                this.clickIndicators.splice(i, 1);
            }
        }
        for (let i = this.grassRustles.length - 1; i >= 0; i--) {
            const gr = this.grassRustles[i];
            gr.age += dt;
            gr.x += gr.vx * dt;
            gr.y += gr.vy * dt;
            if (gr.age >= gr.maxAge) {
                this.rustlePool.release(gr);
                this.grassRustles.splice(i, 1);
            }
        }
    }

    renderTerrain(ctx) {
        const destW = MAP_CROP.DEST_WIDTH;
        const destH = MAP_CROP.DEST_HEIGHT;
        const mapImg = assetLoader.getImage(MAP_ASSET_PATH);

        if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) {
            const iw = mapImg.naturalWidth;
            const ih = mapImg.naturalHeight;
            ctx.drawImage(
                mapImg,
                iw * MAP_CROP.SX_RATIO,
                ih * MAP_CROP.SY_RATIO,
                iw * MAP_CROP.SW_RATIO,
                ih * MAP_CROP.SH_RATIO,
                -destW / 2,
                -destH / 2,
                destW,
                destH
            );
        } else {
            ctx.fillStyle = '#182825';
            ctx.fillRect(-destW / 2, -destH / 2, destW, destH);
        }

        ctx.save();
        ctx.strokeStyle = 'rgba(200, 170, 110, 0.36)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.ellipse(0, 0, WORLD.ARENA_RX, WORLD.ARENA_RY, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 77, 109, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        ctx.ellipse(0, 0, WORLD.PATROL_RX, WORLD.PATROL_RY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        for (const ind of this.clickIndicators) {
            const p = ind.age / ind.maxAge;
            const alpha = Math.max(0, 1 - p);
            const mainColor = ind.isAttackMove ? `rgba(255, 42, 85, ${alpha})` : `rgba(46, 255, 123, ${alpha})`;

            ctx.save();
            ctx.translate(ind.x, ind.y);
            const ringR = 24 * (1 - p * 0.55);
            ctx.strokeStyle = mainColor;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * ISO_Y_SCALE, 0, 0, Math.PI * 2);
            ctx.stroke();

            const dist = 28 * (1 - p * 0.68);
            for (let i = 0; i < 4; i++) {
                const angle = (i * Math.PI) / 2 + Math.PI / 4;
                ctx.save();
                ctx.translate(Math.cos(angle) * dist, Math.sin(angle) * dist * ISO_Y_SCALE);
                ctx.rotate(angle + Math.PI);
                ctx.fillStyle = mainColor;
                ctx.beginPath();
                ctx.moveTo(9, 0);
                ctx.lineTo(-5, -5);
                ctx.lineTo(-2, 0);
                ctx.lineTo(-5, 5);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
            ctx.restore();
        }
    }

    renderBrushOverlays(ctx, elapsedTime) {
        ctx.save();
        for (const b of BUSH_ZONES) {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.angle);
            ctx.strokeStyle = 'rgba(82, 183, 136, 0.28)';
            ctx.fillStyle = 'rgba(27, 67, 50, 0.18)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);

            const sway = Math.sin(elapsedTime * 2.6) * 3.5;
            ctx.strokeStyle = 'rgba(64, 145, 108, 0.65)';
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            for (let gx = -b.rx * 0.78; gx <= b.rx * 0.78; gx += 26) {
                for (let gy = -b.ry * 0.55; gy <= b.ry * 0.55; gy += 22) {
                    ctx.beginPath();
                    ctx.moveTo(gx, gy + 6);
                    ctx.quadraticCurveTo(gx + sway, gy - 6, gx + sway * 1.4, gy - 14);
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        for (const gr of this.grassRustles) {
            const alpha = Math.max(0, 1 - gr.age / gr.maxAge);
            ctx.fillStyle = `rgba(116, 198, 157, ${alpha})`;
            ctx.beginPath();
            ctx.ellipse(gr.x, gr.y, 5, 2.5, gr.age * 6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}
