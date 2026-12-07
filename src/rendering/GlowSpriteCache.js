/**
 * Offscreen 64x64 radial glow sprite cache replacing Chromium CPU-heavy `ctx.shadowBlur`
 * in 144 FPS particle, projectile, laser beam, and mark-ring hot loops.
 */

const SPRITE_SIZE = 64;
const HALF = SPRITE_SIZE / 2;
const MAX_CACHE_ENTRIES = 64;

class GlowSpriteCacheStore {
    constructor() {
        this._cache = new Map();
    }

    getSprite(color = '#00f2ff') {
        if (typeof document === 'undefined') return null;
        const key = String(color || '#00f2ff');
        let canvas = this._cache.get(key);
        if (canvas) return canvas;

        if (this._cache.size >= MAX_CACHE_ENTRIES) {
            const firstKey = this._cache.keys().next().value;
            this._cache.delete(firstKey);
        }

        canvas = document.createElement('canvas');
        canvas.width = SPRITE_SIZE;
        canvas.height = SPRITE_SIZE;
        const gctx = canvas.getContext('2d');
        if (gctx) {
            const grad = gctx.createRadialGradient(HALF, HALF, 1, HALF, HALF, HALF);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.24, key);
            grad.addColorStop(0.58, key);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            gctx.globalAlpha = 0.85;
            gctx.fillStyle = grad;
            gctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

            // Fade outer ring smoothly to 0 alpha using destination-in mask
            gctx.globalCompositeOperation = 'destination-in';
            const alphaMask = gctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
            alphaMask.addColorStop(0, 'rgba(255, 255, 255, 1)');
            alphaMask.addColorStop(0.35, 'rgba(255, 255, 255, 0.72)');
            alphaMask.addColorStop(0.72, 'rgba(255, 255, 255, 0.22)');
            alphaMask.addColorStop(1, 'rgba(255, 255, 255, 0)');
            gctx.fillStyle = alphaMask;
            gctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
        }

        this._cache.set(key, canvas);
        return canvas;
    }

    drawGlow(ctx, x, y, radius, color, alpha = 1) {
        const sprite = this.getSprite(color);
        if (!sprite) {
            ctx.save();
            ctx.globalAlpha = alpha * 0.45;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, radius * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }
        const prevAlpha = ctx.globalAlpha;
        ctx.globalAlpha = prevAlpha * alpha;
        ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
        ctx.globalAlpha = prevAlpha;
    }

    drawBeamHalo(ctx, length, halfWidth, color, alpha = 0.35) {
        const prevAlpha = ctx.globalAlpha;
        ctx.fillStyle = color;
        ctx.globalAlpha = prevAlpha * alpha * 0.45;
        ctx.fillRect(0, -halfWidth * 1.48, length, halfWidth * 2.96);
        ctx.globalAlpha = prevAlpha * alpha;
        ctx.fillRect(0, -halfWidth * 1.2, length, halfWidth * 2.4);
        ctx.globalAlpha = prevAlpha;
    }

    get cacheSize() {
        return this._cache.size;
    }
}

export const GlowSpriteCache = new GlowSpriteCacheStore();
