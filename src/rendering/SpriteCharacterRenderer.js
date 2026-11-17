/**
 * Renders smooth 16-frame (4x4) multi-pose 2.5D character sprite animations
 * (idle ping-pong breathing, walk cycle, Q/W/E cast, R ultimate) with eased
 * sub-frame crossfade blending, cached white hit-flash masks, and E-blink echo.
 */
import { assetLoader } from '../core/AssetLoader.js';

const whiteMaskCache = new Map();
const DEFAULT_ANIMS = Object.freeze({
    idle: [0, 1, 2, 3, 2, 1],
    walk: [4, 5, 6, 7],
    cast: [8, 9, 10, 11],
    ult: [12, 13, 14, 15]
});

function getWhiteHitMask(url, img, sx, sy, sw, sh) {
    const cacheKey = `${url}:${sx}:${sy}:${sw}:${sh}`;
    if (whiteMaskCache.has(cacheKey)) return whiteMaskCache.get(cacheKey);
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    if (!canvas || !canvas.getContext) return null;
    canvas.width = sw;
    canvas.height = sh;
    const octx = canvas.getContext('2d');
    if (!octx) return null;

    octx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, sw, sh);
    whiteMaskCache.set(cacheKey, canvas);
    return canvas;
}

function resolveAnimationState(entity, elapsedTime, spriteCfg) {
    const anims = spriteCfg.animations || DEFAULT_ANIMS;
    if (entity.castLockTimer > 0) {
        const seq = entity.castSlot === 'R' ? (anims.ult || DEFAULT_ANIMS.ult) : (anims.cast || DEFAULT_ANIMS.cast);
        const prog = Math.max(0, Math.min(0.999, 1 - entity.castLockTimer / Math.max(0.01, entity.castTotalTime)));
        const pos = prog * (seq.length - 0.15);
        const idx = Math.floor(pos);
        return {
            frameA: seq[idx],
            frameB: seq[Math.min(seq.length - 1, idx + 1)],
            frac: pos - idx,
            stateKind: entity.castSlot === 'R' ? 'ult' : 'cast'
        };
    }

    if (entity.isMoving) {
        const seq = anims.walk || DEFAULT_ANIMS.walk;
        const pos = ((entity.walkCycle / (Math.PI * 2)) * seq.length) % seq.length;
        const safePos = pos < 0 ? pos + seq.length : pos;
        const idx = Math.floor(safePos) % seq.length;
        return {
            frameA: seq[idx],
            frameB: seq[(idx + 1) % seq.length],
            frac: safePos - Math.floor(safePos),
            stateKind: 'walk'
        };
    }

    const seq = anims.idle || DEFAULT_ANIMS.idle;
    const pos = (elapsedTime * 3.8) % seq.length;
    const idx = Math.floor(pos) % seq.length;
    return {
        frameA: seq[idx],
        frameB: seq[(idx + 1) % seq.length],
        frac: pos - Math.floor(pos),
        stateKind: 'idle'
    };
}

function getCellRect(frameIndex, spriteCfg) {
    const sw = spriteCfg.cellWidth || 400;
    const sh = spriteCfg.cellHeight || 400;
    const cols = spriteCfg.cols || 4;
    return {
        sx: (frameIndex % cols) * sw,
        sy: Math.floor(frameIndex / cols) * sh,
        sw,
        sh
    };
}

function drawArcaneAura(ctx, entity, elapsedTime, ox, oy) {
    const isCasting = entity.castLockTimer > 0;
    const isUlt = isCasting && entity.castSlot === 'R';
    const primary = isUlt ? '#ffbe0b' : '#00e5ff';

    ctx.save();
    ctx.translate(ox, oy);
    ctx.shadowColor = primary;
    ctx.shadowBlur = isCasting ? 20 : 10;
    ctx.fillStyle = isUlt ? 'rgba(255, 190, 11, 0.24)' : 'rgba(0, 229, 255, 0.22)';
    ctx.strokeStyle = primary;
    ctx.lineWidth = isCasting ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, isCasting ? 18 : 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

export const SpriteCharacterRenderer = {
    isReady(spriteCfg) {
        if (!spriteCfg) return false;
        const sheet = spriteCfg.sheetUrl ? assetLoader.getImage(spriteCfg.sheetUrl) : null;
        if (sheet && sheet.complete && sheet.naturalWidth > 0) return true;
        const single = spriteCfg.url ? assetLoader.getImage(spriteCfg.url) : null;
        return Boolean(single && single.complete && single.naturalWidth > 0);
    },

    render(ctx, entity, elapsedTime, spriteCfg) {
        if (!spriteCfg) return false;

        const sheetImg = spriteCfg.sheetUrl ? assetLoader.getImage(spriteCfg.sheetUrl) : null;
        const useSheet = Boolean(sheetImg && sheetImg.complete && sheetImg.naturalWidth > 0);
        const singleImg = !useSheet && spriteCfg.url ? assetLoader.getImage(spriteCfg.url) : null;
        const useSingle = Boolean(!useSheet && singleImg && singleImg.complete && singleImg.naturalWidth > 0);
        if (!useSheet && !useSingle) return false;

        const img = useSheet ? sheetImg : singleImg;
        const activeUrl = useSheet ? spriteCfg.sheetUrl : spriteCfg.url;
        const anim = useSheet ? resolveAnimationState(entity, elapsedTime, spriteCfg) : null;
        const rectA = useSheet
            ? getCellRect(anim.frameA, spriteCfg)
            : (spriteCfg.crop || { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight });

        const drawH = spriteCfg.drawHeight || 112;
        const drawW = drawH * (rectA.sw / rectA.sh);
        const ax = (spriteCfg.anchorX ?? 0.5) * drawW;
        const ay = (spriteCfg.anchorY ?? 0.955) * drawH;

        const faceRight = Math.cos(entity.facingAngle) >= 0;
        const stride = entity.isMoving ? Math.sin(entity.walkCycle) : 0;
        const tilt = entity.castLockTimer > 0
            ? 0
            : entity.isMoving ? stride * 0.045 : Math.sin(elapsedTime * 2.2) * 0.01;
        const breatheY = entity.isMoving
            ? 1 - Math.abs(stride) * 0.03
            : 1 + Math.sin(elapsedTime * 3.4) * 0.012;

        ctx.save();
        if (useSheet && anim.stateKind === 'cast' && entity.castSlot === 'E') {
            ctx.save();
            ctx.globalAlpha = 0.28;
            ctx.translate(-Math.cos(entity.facingAngle) * 16, -Math.sin(entity.facingAngle) * 10);
            ctx.scale(faceRight ? 1 : -1, 1);
            ctx.drawImage(img, 0, 0, rectA.sw, rectA.sh, -ax, -ay, drawW, drawH);
            ctx.restore();
        }

        ctx.scale(faceRight ? 1 : -1, 1);
        ctx.rotate(tilt);
        ctx.scale(1, breatheY);

        if (entity.hitFlashTimer > 0) {
            const mask = getWhiteHitMask(activeUrl, img, rectA.sx, rectA.sy, rectA.sw, rectA.sh);
            const srcA = mask || img;
            const sxA = mask ? 0 : rectA.sx;
            const syA = mask ? 0 : rectA.sy;
            ctx.drawImage(srcA, sxA, syA, rectA.sw, rectA.sh, -ax, -ay, drawW, drawH);
        } else {
            ctx.drawImage(img, rectA.sx, rectA.sy, rectA.sw, rectA.sh, -ax, -ay, drawW, drawH);

            // Eased sub-frame crossfade overlay on transition tail for fluid 60-144 FPS motion
            if (useSheet && anim.frameB !== anim.frameA && anim.frac > 0.62) {
                const t = (anim.frac - 0.62) / 0.38;
                const blend = t * t * (3 - 2 * t) * 0.72;
                const rectB = getCellRect(anim.frameB, spriteCfg);
                ctx.save();
                ctx.globalAlpha = blend;
                ctx.drawImage(img, rectB.sx, rectB.sy, rectB.sw, rectB.sh, -ax, -ay, drawW, drawH);
                ctx.restore();
            }
        }

        if (useSingle && spriteCfg.gauntletOffset) {
            drawArcaneAura(ctx, entity, elapsedTime, spriteCfg.gauntletOffset.x, spriteCfg.gauntletOffset.y);
        }

        ctx.restore();
        return true;
    }
};
