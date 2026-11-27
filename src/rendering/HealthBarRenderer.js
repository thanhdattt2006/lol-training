/**
 * Renders LoL-style discrete 3-4-5 HP pip bars, shield pips, Ezreal W (+1 HP) mark badges,
 * and perimeter caster windup headers with circular portrait badges.
 */
import { assetLoader } from '../core/AssetLoader.js';

function drawCircularPortrait(ctx, portraitUrl, cx, cy, radius, borderColor, lineWidth = 2) {
    ctx.fillStyle = '#091420';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    if (portraitUrl) {
        const img = assetLoader.getImage(portraitUrl);
        if (img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
            ctx.clip();
            const d = radius * 1.85;
            ctx.drawImage(img, cx - d / 2, cy - d / 2, d, d);
            ctx.restore();
        }
    }
    ctx.stroke();
}

export class HealthBarRenderer {
    static renderUnitBar(ctx, opts) {
        const {
            x,
            y,
            hp,
            maxHp,
            shield = 0,
            isPlayer = false,
            isMinion = false,
            name = '',
            portraitUrl = null,
            hasMark = false,
            hitFlash = 0,
            colorblindMode = false
        } = opts;

        ctx.save();
        ctx.translate(x, y);

        const totalSlots = maxHp + shield;
        const barW = isMinion ? (maxHp === 4 ? 58 : 46) : 96;
        const barH = isMinion ? 8 : 13;
        const startX = -barW / 2;

        if (!isMinion) {
            const playerRingColor = colorblindMode ? '#ffd166' : '#00f2ff';
            drawCircularPortrait(ctx, portraitUrl, startX - 14, barH / 2 - 1, 13, isPlayer ? playerRingColor : '#ff2a55', 2);

            ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
            ctx.shadowColor = '#000000';
            ctx.shadowBlur = 4;
            ctx.fillStyle = isPlayer ? '#e2f1ff' : '#ffd6de';
            ctx.textAlign = 'left';
            ctx.fillText(`${name}`, startX, -5);

            ctx.textAlign = 'right';
            ctx.fillStyle = '#f8f9fa';
            ctx.fillText(`${hp}/${maxHp} HP`, startX + barW, -5);
            ctx.shadowBlur = 0;
        }

        ctx.fillStyle = 'rgba(4, 10, 18, 0.92)';
        ctx.strokeStyle = isMinion ? 'rgba(0, 0, 0, 0.9)' : isPlayer ? '#c8aa6e' : '#b83b4a';
        ctx.lineWidth = isMinion ? 1.5 : 2;
        ctx.beginPath();
        ctx.roundRect(startX - 2, -2, barW + 4, barH + 4, 3);
        ctx.fill();
        ctx.stroke();

        const gap = 2.5;
        const slotW = (barW - gap * (totalSlots - 1)) / totalSlots;

        for (let i = 0; i < totalSlots; i++) {
            const sx = startX + i * (slotW + gap);
            if (i < hp) {
                const playerHpColor = colorblindMode ? '#f1c40f' : '#2ecc71';
                ctx.fillStyle =
                    hitFlash > 0 ? '#ffffff' : isPlayer ? playerHpColor : isMinion ? '#e63946' : '#ff2a55';
            } else if (i < hp + shield) {
                ctx.fillStyle = '#e0fbfc';
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
            }

            ctx.beginPath();
            ctx.roundRect(sx, 0, slotW, barH, 1.5);
            ctx.fill();

            if (i < hp && hitFlash <= 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
                ctx.fillRect(sx, 0, slotW, barH * 0.35);
            }
        }

        if (hasMark) {
            const markX = startX + barW + 8;
            ctx.fillStyle = '#ffbe0b';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(markX, -2, 46, barH + 4, 4);
            ctx.fill();
            ctx.stroke();

            ctx.font = '800 10px "Be Vietnam Pro", sans-serif';
            ctx.fillStyle = '#000000';
            ctx.textAlign = 'center';
            ctx.fillText('W +1HP', markX + 23, barH - 2);
        }

        ctx.restore();
    }

    static renderPerimeterHeader(ctx, caster) {
        const isCasting = caster.castLockTimer > 0;
        const offsetY = caster.config?.spriteConfig?.barOffsetY || -78;
        ctx.save();
        ctx.translate(caster.x, caster.y + offsetY);

        drawCircularPortrait(ctx, caster.portraitUrl, -32, 0, 10, isCasting ? '#ffbe0b' : '#ff2a55', 1.5);

        ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
        ctx.fillStyle = isCasting ? '#ffe66d' : '#ffd6de';
        ctx.textAlign = 'left';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 4;
        ctx.fillText(isCasting ? `${caster.name} [${caster.castSlot}]` : caster.name, -18, 4);
        ctx.shadowBlur = 0;

        if (isCasting) {
            const prog = Math.min(1, 1 - caster.castLockTimer / Math.max(0.01, caster.castTotalTime));
            ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            ctx.strokeStyle = '#ffbe0b';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(-38, 10, 76, 6, 3);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffbe0b';
            ctx.beginPath();
            ctx.roundRect(-37, 11, 74 * prog, 4, 2);
            ctx.fill();
        }

        ctx.restore();
    }
}
