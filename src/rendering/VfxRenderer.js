/**
 * Pure stateless renderer for ground hazards (Lux E, Lux R laser warning & firing beam),
 * linear skillshots + tether chains (Blitzcrank Q, Thresh Q), homing bolts, and pooled particles.
 */
import { ISO_Y_SCALE } from '../config/constants.js';
import { PROJECTILE_STYLE_RENDERERS } from './projectileStyles.js';

const CHAIN_STYLES = Object.freeze({
    blitz_q: { stroke: '#adb5bd', width: 5, dash: [12, 6], blur: 0 },
    thresh_q: { stroke: '#00f5d4', width: 4, dash: [10, 5], blur: 12 }
});

export class VfxRenderer {
    static renderGroundHazards(ctx, combatSystem, elapsedTime) {
        for (const z of combatSystem.groundZones) {
            const progress = Math.min(1, z.timer / z.delay);
            const ry = z.radius * ISO_Y_SCALE;

            ctx.save();
            ctx.translate(z.x, z.y);
            ctx.fillStyle = z.isPlayerOwned ? 'rgba(0, 242, 255, 0.14)' : 'rgba(255, 215, 0, 0.18)';
            ctx.strokeStyle = z.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 0, z.radius, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = z.isPlayerOwned ? 'rgba(144, 241, 239, 0.30)' : 'rgba(255, 243, 176, 0.34)';
            ctx.strokeStyle = z.secondaryColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, z.radius * progress, ry * progress, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.shadowColor = z.color;
            ctx.shadowBlur = 16;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, -8, 11 + Math.sin(elapsedTime * 12) * 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        for (const l of combatSystem.laserBeams) {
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
                ctx.moveTo(0, -l.radius);
                ctx.lineTo(l.length, -l.radius);
                ctx.moveTo(0, l.radius);
                ctx.lineTo(l.length, l.radius);
                ctx.stroke();
                ctx.setLineDash([]);

                ctx.strokeStyle = l.secondaryColor;
                ctx.shadowColor = l.color;
                ctx.shadowBlur = 14;
                ctx.lineWidth = 2 + p * 8;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(l.length, 0);
                ctx.stroke();
            } else {
                ctx.globalAlpha = Math.max(0, 1 - l.postFireTimer / 0.28);
                ctx.shadowColor = l.color;
                ctx.shadowBlur = 28;
                ctx.fillStyle = l.color;
                ctx.fillRect(0, -l.radius, l.length, l.radius * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, -l.radius * 0.48, l.length, l.radius * 0.96);
            }
            ctx.restore();
        }
    }

    static renderProjectilesAndEffects(ctx, combatSystem, elapsedTime) {
        for (const p of combatSystem.projectiles) {
            ctx.save();
            const chainCfg = CHAIN_STYLES[p.visualStyle];
            if (chainCfg) {
                const ox = p.casterEntity ? p.casterEntity.x : p.startX;
                const oy = p.casterEntity ? p.casterEntity.y - 26 : p.startY - 26;
                ctx.save();
                ctx.strokeStyle = chainCfg.stroke;
                if (chainCfg.blur > 0) {
                    ctx.shadowColor = chainCfg.stroke;
                    ctx.shadowBlur = chainCfg.blur;
                }
                ctx.lineWidth = chainCfg.width;
                ctx.setLineDash(chainCfg.dash);
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.lineTo(p.x, p.y - 22);
                ctx.stroke();
                ctx.restore();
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
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 16;

            const styleDraw = PROJECTILE_STYLE_RENDERERS[p.visualStyle] || PROJECTILE_STYLE_RENDERERS.ezreal_q;
            styleDraw(ctx, p, elapsedTime);
            ctx.restore();
        }

        for (const h of combatSystem.homingBolts) {
            ctx.save();
            ctx.translate(h.x, h.y - 24);
            ctx.shadowColor = h.color;
            ctx.shadowBlur = 12;
            ctx.fillStyle = h.color;
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        for (const pt of combatSystem.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.maxAge);
            ctx.fillStyle = pt.color;
            ctx.shadowColor = pt.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
}
