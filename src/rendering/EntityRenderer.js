/**
 * Renders individual Y-sorted actors (Perimeter Casters with bush stealth check,
 * Minions, Player Champion, Enemy Target Bot) along with shadows, ground rings,
 * Spacebar highlight, hitbox debug, W mark, barrier shield, and HP bars.
 */
import { ISO_Y_SCALE } from '../config/constants.js';
import { LANE_TARGET_VARIANTS } from '../data/champions.data.js';
import { MINION_SPRITES } from '../data/sprites.data.js';
import { drawChampionArt, drawMinionArt } from './champions/index.js';
import { HealthBarRenderer } from './HealthBarRenderer.js';
import { SpriteCharacterRenderer } from './SpriteCharacterRenderer.js';
import { SpriteVfxRenderer } from './SpriteVfxRenderer.js';

function drawGroundEllipse(ctx, rx, ry, stroke, fill = null, lineWidth = 2, dash = null, rot = 0) {
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, rot, 0, Math.PI * 2);
    if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
    }
    ctx.stroke();
    ctx.restore();
}

export function renderPerimeterCaster(ctx, pc, elapsedTime) {
    if (pc.isInBush) return;

    ctx.save();
    ctx.translate(pc.x, pc.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(2, 6, 28, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    const isCasting = pc.castLockTimer > 0;
    drawGroundEllipse(
        ctx, 34, 34 * ISO_Y_SCALE,
        isCasting ? '#ffbe0b' : 'rgba(255, 42, 85, 0.65)',
        isCasting ? 'rgba(255, 190, 11, 0.18)' : 'rgba(255, 42, 85, 0.06)',
        isCasting ? 3.2 : 2
    );

    if (isCasting && !pc.hideAimDuringWindup) {
        ctx.save();
        ctx.rotate(pc.facingAngle);
        ctx.fillStyle = 'rgba(255, 190, 11, 0.78)';
        ctx.beginPath();
        ctx.moveTo(48, 0);
        ctx.lineTo(30, -9);
        ctx.lineTo(34, 0);
        ctx.lineTo(30, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    const pcSprite = pc.config?.spriteConfig || null;
    ctx.save();
    ctx.translate(0, pcSprite ? 0 : (pc.isMoving ? Math.abs(Math.sin(pc.walkCycle)) * -4.5 : 0));
    if (!SpriteCharacterRenderer.render(ctx, pc, elapsedTime, pcSprite)) {
        drawChampionArt(pc.champId, ctx, pc, elapsedTime);
    }
    ctx.restore();
    ctx.restore();

    HealthBarRenderer.renderPerimeterHeader(ctx, pc);
}

export function renderMinion(ctx, m, showHitbox, elapsedTime = 0) {
    if (m.hp <= 0) return;

    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 4, m.hitboxRadius * 0.9, m.hitboxRadius * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    if (showHitbox) {
        drawGroundEllipse(ctx, m.hitboxRadius, m.hitboxRadius, '#ff9f1c', null, 1.5, [4, 3]);
    }

    const mSprite = MINION_SPRITES[m.type] || null;
    ctx.save();
    ctx.translate(0, mSprite ? 0 : Math.sin(m.walkCycle) * -2.5);
    const drawnMinion = SpriteCharacterRenderer.render(ctx, m, elapsedTime, mSprite);
    if (!drawnMinion) drawMinionArt(ctx, m);
    ctx.restore();
    ctx.restore();

    const mBarY = drawnMinion && mSprite?.barOffsetY ? mSprite.barOffsetY : -50;
    HealthBarRenderer.renderUnitBar(ctx, {
        x: m.x,
        y: m.y + mBarY,
        hp: m.hp,
        maxHp: m.maxHp,
        shield: 0,
        isPlayer: false,
        isMinion: true,
        hasMark: m.markedTimer > 0,
        hitFlash: m.hitFlashTimer
    });
}

export function renderChampion(ctx, champ, elapsedTime, { showHitbox, showAttackRange, isSpaceHighlighted, colorblindMode = false }) {
    ctx.save();
    ctx.translate(champ.x, champ.y);

    if (champ.isPlayer && isSpaceHighlighted) {
        const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 82);
        grad.addColorStop(0, 'rgba(255, 230, 77, 0.38)');
        grad.addColorStop(1, 'rgba(255, 230, 77, 0)');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#ffe64d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 75, 75 * ISO_Y_SCALE, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    if (champ.isPlayer && showAttackRange) {
        drawGroundEllipse(ctx, champ.attackRange, champ.attackRange * ISO_Y_SCALE, 'rgba(200, 170, 110, 0.42)', 'rgba(200, 170, 110, 0.03)', 1.8);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(2, 6, 30, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    drawGroundEllipse(
        ctx, champ.hitboxRadius, champ.hitboxRadius * ISO_Y_SCALE,
        champ.isPlayer ? (colorblindMode ? 'rgba(255, 209, 102, 0.86)' : 'rgba(0, 242, 255, 0.78)') : 'rgba(255, 42, 85, 0.80)',
        null, 2.4
    );

    if (showHitbox) {
        drawGroundEllipse(ctx, champ.hitboxRadius, champ.hitboxRadius, '#2eff7b', 'rgba(46, 255, 123, 0.14)', 2, [5, 4]);
    }
    if (champ.ccImmuneTimer > 0) {
        drawGroundEllipse(ctx, 42, 29, 'rgba(123, 241, 255, 0.85)', null, 2.2, [8, 6], -elapsedTime * 3.5);
    }
    if (champ.rootTimer > 0 && !SpriteVfxRenderer.drawSnareCage(ctx, elapsedTime)) {
        drawGroundEllipse(ctx, 38, 26, '#c77dff', 'rgba(157, 78, 221, 0.28)', 3, null, elapsedTime * 2);
    }

    const spriteCfg = champ.isPlayer
        ? champ.config?.spriteConfig
        : LANE_TARGET_VARIANTS[champ.botVariant]?.spriteConfig || null;
    // Foot-aligned spritesheets already encode stride/breathing; keep bob minimal to avoid sub-pixel blur.
    const bobY = spriteCfg
        ? 0
        : (champ.isMoving ? Math.abs(Math.sin(champ.walkCycle)) * -5 : Math.sin(elapsedTime * 3.2) * -2);
    ctx.save();
    ctx.translate(0, bobY);
    const drawnSprite = SpriteCharacterRenderer.render(ctx, champ, elapsedTime, spriteCfg);
    if (!drawnSprite) {
        drawChampionArt(champ.isPlayer ? champ.config.id : champ.botVariant, ctx, champ, elapsedTime);
    }
    ctx.restore();

    if (champ.markedTimer > 0) {
        ctx.save();
        ctx.translate(0, -32);
        ctx.rotate(elapsedTime * 4.5);
        ctx.strokeStyle = 'rgba(255, 190, 11, 0.34)';
        ctx.lineWidth = 8;
        ctx.setLineDash([16, 10]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 44, 30, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffbe0b';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
    }

    if (champ.shield > 0) {
        ctx.save();
        ctx.translate(0, -32);
        const shGrad = ctx.createRadialGradient(-10, -10, 6, 0, 0, 48);
        shGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        shGrad.addColorStop(0.7, 'rgba(0, 242, 255, 0.25)');
        shGrad.addColorStop(1, 'rgba(0, 242, 255, 0.55)');
        ctx.fillStyle = shGrad;
        ctx.strokeStyle = '#90f1ef';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    ctx.restore();

    const barOffsetY = drawnSprite && spriteCfg?.barOffsetY ? spriteCfg.barOffsetY : -84;
    HealthBarRenderer.renderUnitBar(ctx, {
        x: champ.x,
        y: champ.y + barOffsetY,
        hp: champ.hp,
        maxHp: champ.maxHp,
        shield: champ.shield,
        isPlayer: champ.isPlayer,
        isMinion: false,
        name: champ.name,
        portraitUrl: champ.portraitUrl,
        hasMark: champ.markedTimer > 0,
        hitFlash: champ.hitFlashTimer,
        colorblindMode
    });
}
