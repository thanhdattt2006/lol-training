/**
 * Pure stateless renderer for ground hazards (Lux E flying orb + slow zone, Lux R laser),
 * linear skillshots + chain links (Blitzcrank Q, Thresh Q), Lux W boomerang, homing bolts & particles.
 * Uses 2.5D VFX Sprite Sheets + Offscreen GlowSpriteCache (zero ctx.shadowBlur in RAF loop).
 */
import { ISO_Y_SCALE } from '../config/constants.js';
import { GlowSpriteCache } from './GlowSpriteCache.js';
import { PROJECTILE_STYLE_RENDERERS } from './projectileStyles.js';
import { SpriteVfxRenderer } from './SpriteVfxRenderer.js';

const CHAIN_STYLES = new Set(['blitz_q', 'thresh_q']);

export class VfxRenderer {
    static renderGroundHazards(ctx, combatSystem, elapsedTime) {
        for (let i = 0; i < combatSystem.groundZones.length; i++) {
            const z = combatSystem.groundZones[i];
            const ry = z.radius * ISO_Y_SCALE;
            ctx.save();
            if (z.isTraveling) {
                ctx.strokeStyle = z.isPlayerOwned ? 'rgba(0, 242, 255, 0.35)' : 'rgba(255, 215, 0, 0.25)';
                ctx.lineWidth = 2;
                ctx.setLineDash([8, 8]);
                ctx.beginPath();
                ctx.ellipse(z.x, z.y, z.radius * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                if (!SpriteVfxRenderer.drawGroundOrb(ctx, z, elapsedTime)) {
                    GlowSpriteCache.drawGlow(ctx, z.orbX, z.orbY - 22, 28, z.color, 0.9);
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath(); ctx.arc(z.orbX, z.orbY - 22, 8, 0, Math.PI * 2); ctx.fill();
                }
                ctx.restore();
                continue;
            }

            const progress = Math.min(1, z.timer / z.delay);
            ctx.translate(z.x, z.y);
            ctx.fillStyle = z.isPlayerOwned ? 'rgba(0, 242, 255, 0.14)' : 'rgba(255, 215, 0, 0.18)';
            ctx.strokeStyle = z.color;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(0, 0, z.radius, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.fillStyle = z.isPlayerOwned ? 'rgba(144, 241, 239, 0.30)' : 'rgba(255, 243, 176, 0.34)';
            ctx.strokeStyle = z.secondaryColor;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(0, 0, z.radius * progress, ry * progress, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();

            if (!SpriteVfxRenderer.drawGroundOrb(ctx, z, elapsedTime)) {
                const orbR = 11 + Math.sin(elapsedTime * 12) * 3;
                GlowSpriteCache.drawGlow(ctx, z.x, z.y - 8, orbR * 2.4, z.color, 0.85);
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(z.x, z.y - 8, orbR, 0, Math.PI * 2); ctx.fill();
            }
        }

        for (let i = 0; i < combatSystem.laserBeams.length; i++) {
            const l = combatSystem.laserBeams[i];
            ctx.save();
            ctx.translate(l.x, l.y);
            ctx.rotate(l.angle);
            if (!l.fired) {
                const p = Math.min(1, l.timer / l.delay);
                ctx.fillStyle = l.isPlayerOwned ? 'rgba(255, 247, 153, 0.16)' : 'rgba(255, 30, 86, 0.22)';
                ctx.fillRect(0, -l.radius, l.length, l.radius * 2);
                ctx.strokeStyle = l.color;
                ctx.lineWidth = 2;
                ctx.setLineDash([12, 8]);
                ctx.beginPath();
                ctx.moveTo(0, -l.radius); ctx.lineTo(l.length, -l.radius);
                ctx.moveTo(0, l.radius); ctx.lineTo(l.length, l.radius);
                ctx.stroke();
                ctx.setLineDash([]);
                GlowSpriteCache.drawBeamHalo(ctx, l.length, 4 + p * 6, l.color, 0.45);
                ctx.strokeStyle = l.secondaryColor;
                ctx.lineWidth = 2 + p * 8;
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(l.length, 0); ctx.stroke();
            } else {
                ctx.globalAlpha = Math.max(0, 1 - l.postFireTimer / 0.28);
                GlowSpriteCache.drawBeamHalo(ctx, l.length, l.radius, l.color, 0.6);
                ctx.fillStyle = l.color; ctx.fillRect(0, -l.radius, l.length, l.radius * 2);
                ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -l.radius * 0.48, l.length, l.radius * 0.96);
            }
            ctx.restore();
        }
    }

    static renderProjectilesAndEffects(ctx, combatSystem, elapsedTime, player = null) {
        SpriteVfxRenderer.renderSpecialEffects(ctx, combatSystem, elapsedTime);
        if (player?.activeTether) {
            const t = player.activeTether;
            SpriteVfxRenderer.drawChain(ctx, t.anchorX, t.anchorY - 26, player.x, player.y - 24, t.style);
        }

        const projs = combatSystem.projectiles;
        for (let i = 0; i < projs.length; i++) {
            const p = projs[i];
            ctx.save();
            if (CHAIN_STYLES.has(p.visualStyle)) {
                const ox = p.casterEntity ? p.casterEntity.x : p.startX;
                const oy = p.casterEntity ? p.casterEntity.y - 26 : p.startY - 26;
                SpriteVfxRenderer.drawChain(ctx, ox, oy, p.x, p.y - 22, p.visualStyle);
            }
            ctx.strokeStyle = p.isPlayerOwned ? 'rgba(0, 242, 255, 0.45)' : 'rgba(255, 42, 85, 0.65)';
            ctx.fillStyle = p.isPlayerOwned ? 'rgba(0, 242, 255, 0.08)' : 'rgba(255, 42, 85, 0.14)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, p.radius, p.radius * ISO_Y_SCALE, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.translate(p.x, p.y - 22);
            ctx.rotate(p.angle);
            if (!SpriteVfxRenderer.drawProjectile(ctx, p, elapsedTime)) {
                GlowSpriteCache.drawGlow(ctx, 0, 0, p.radius * 1.4, p.color, 0.55);
                const styleDraw = PROJECTILE_STYLE_RENDERERS[p.visualStyle] || PROJECTILE_STYLE_RENDERERS.ezreal_q;
                styleDraw(ctx, p, elapsedTime);
            }
            ctx.restore();
        }

        const booms = combatSystem.boomerangs || [];
        for (let i = 0; i < booms.length; i++) {
            const b = booms[i];
            if (!SpriteVfxRenderer.drawBoomerang(ctx, b, elapsedTime)) {
                ctx.save();
                ctx.translate(b.x, b.y - 24);
                ctx.rotate(b.spinAngle);
                GlowSpriteCache.drawGlow(ctx, 0, 0, 30, b.color, 0.55);
                ctx.strokeStyle = b.color; ctx.lineWidth = 5;
                ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
                ctx.strokeStyle = b.secondaryColor; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 1.4); ctx.stroke();
                ctx.restore();
            }
        }

        const bolts = combatSystem.homingBolts;
        for (let i = 0; i < bolts.length; i++) {
            const h = bolts[i];
            if (SpriteVfxRenderer.drawHomingBolt(ctx, h, elapsedTime)) continue;
            GlowSpriteCache.drawGlow(ctx, h.x, h.y - 24, 18, h.color, 0.9);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(h.x, h.y - 24, 4, 0, Math.PI * 2); ctx.fill();
        }

        const parts = combatSystem.particles;
        for (let i = 0; i < parts.length; i++) {
            const pt = parts[i];
            const alpha = Math.max(0, 1 - pt.age / pt.maxAge);
            GlowSpriteCache.drawGlow(ctx, pt.x, pt.y, pt.r * 2.6, pt.color, alpha);
        }
    }
}
