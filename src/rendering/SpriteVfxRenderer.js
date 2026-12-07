/**
 * Stateless 2.5D Skill VFX Sprite Sheet renderer with repeating chain links (Thresh/Blitz),
 * rotating skillshots, Lux W boomerang, Lux E orb/vortex, and CC snare cage.
 * Returns false whenever a sheet is still loading so callers cleanly fall back to vector art.
 */
import { assetLoader } from '../core/AssetLoader.js';
import { getVfxSpriteConfig, VFX_CELL_SIZE } from '../data/vfxSprites.data.js';

const CHAIN_LINK_THEMES = Object.freeze({
    blitz_q: { fill: '#9aa5b1', stroke: '#3e4c59', glow: null, linkLen: 15, linkW: 7, spacing: 14 },
    thresh_q: { fill: '#1b4332', stroke: '#00f5d4', glow: '#00f5d4', linkLen: 14, linkW: 6, spacing: 13 }
});

function drawVfxCell(ctx, key, { x = 0, y = 0, angle = 0, elapsedTime = 0, width = null, height = null, alpha = 1 } = {}) {
    const cfg = getVfxSpriteConfig(key);
    if (!cfg || !assetLoader.isReady(cfg.sheetUrl)) return false;
    const img = assetLoader.getImage(cfg.sheetUrl);
    if (!img) return false;

    const w = width ?? cfg.width;
    const h = height ?? cfg.height;
    const sx = cfg.col * VFX_CELL_SIZE;
    const sy = cfg.row * VFX_CELL_SIZE;

    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle + (cfg.spinSpeed ? elapsedTime * cfg.spinSpeed : 0));
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(
        img,
        sx, sy, VFX_CELL_SIZE, VFX_CELL_SIZE,
        -w / 2 + (cfg.offsetX || 0), -h / 2 + (cfg.offsetY || 0), w, h
    );
    ctx.restore();
    return true;
}

export const SpriteVfxRenderer = {
    drawProjectile(ctx, p, elapsedTime) {
        return drawVfxCell(ctx, p.visualStyle, {
            x: 0,
            y: 0,
            angle: 0,
            elapsedTime
        });
    },

    drawBoomerang(ctx, b, elapsedTime) {
        return drawVfxCell(ctx, b.visualStyle || 'lux_w', {
            x: b.x,
            y: b.y - 24,
            angle: b.spinAngle * 0.2,
            elapsedTime
        });
    },

    drawGroundOrb(ctx, z, elapsedTime) {
        if (z.isTraveling) {
            return drawVfxCell(ctx, 'lux_e_orb', {
                x: z.orbX,
                y: z.orbY - 22,
                elapsedTime
            });
        }
        const pulse = 1 + Math.sin(elapsedTime * 10) * 0.08;
        const size = Math.min(110, z.radius * 0.65) * pulse;
        return drawVfxCell(ctx, 'lux_e_core', {
            x: z.x,
            y: z.y - 8,
            elapsedTime,
            width: size,
            height: size * 0.85,
            alpha: 0.92
        });
    },

    drawHomingBolt(ctx, h, elapsedTime) {
        if (h.label !== 'E') return false;
        return drawVfxCell(ctx, 'ezreal_e', {
            x: h.x,
            y: h.y - 24,
            angle: h.targetEntity ? Math.atan2(h.targetEntity.y - h.y, h.targetEntity.x - h.x) : 0,
            elapsedTime,
            width: 44,
            height: 44
        });
    },

    drawSnareCage(ctx, elapsedTime) {
        return drawVfxCell(ctx, 'snare_cage', {
            x: 0,
            y: -4,
            elapsedTime
        });
    },

    /**
     * Renders repeating interlocking metallic/spectral chain links between (x1, y1) and (x2, y2).
     */
    drawChain(ctx, x1, y1, x2, y2, styleKey) {
        const theme = CHAIN_LINK_THEMES[styleKey];
        if (!theme) return false;

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) return true;

        const angle = Math.atan2(dy, dx);
        const count = Math.max(1, Math.floor(dist / theme.spacing));

        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(angle);
        if (theme.glow) {
            ctx.strokeStyle = theme.glow;
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = theme.linkW + 5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(dist, 0);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = theme.stroke;
        ctx.fillStyle = theme.fill;
        ctx.lineWidth = 2.2;

        for (let i = 0; i <= count; i++) {
            const lx = i * theme.spacing;
            if (lx > dist - 4) break;
            const halfW = i % 2 === 0 ? theme.linkW * 0.5 : theme.linkW * 0.34;
            ctx.beginPath();
            ctx.ellipse(lx + theme.linkLen * 0.5, 0, theme.linkLen * 0.5, halfW, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
        return true;
    }
};
