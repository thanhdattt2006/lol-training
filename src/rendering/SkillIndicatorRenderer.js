/**
 * Renders Smartcast / Normal-cast skill aiming indicators on the ground plane
 * (range ring, directional skillshot arrow, or ground AOE preview).
 */
import { ISO_Y_SCALE } from '../config/constants.js';

export function renderSkillIndicator(ctx, player, targetX, targetY, skill) {
    if (!player || !skill) return;
    ctx.save();

    if (skill.range > 0) {
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.52)';
        ctx.fillStyle = 'rgba(0, 229, 255, 0.03)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(player.x, player.y, skill.range, skill.range * ISO_Y_SCALE, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    if (skill.type === 'linear_projectile' || skill.type === 'linear_wave' || skill.type === 'instant_laser' || skill.type === 'boomerang_shield') {
        const angle = Math.atan2(targetY - player.y, targetX - player.x);
        const len = skill.range;
        const halfW = skill.radius || 32;

        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(angle);
        const grad = ctx.createLinearGradient(0, 0, len, 0);
        grad.addColorStop(0, 'rgba(0, 229, 255, 0.12)');
        grad.addColorStop(0.7, 'rgba(0, 229, 255, 0.28)');
        grad.addColorStop(1, 'rgba(0, 247, 255, 0.52)');
        ctx.fillStyle = grad;
        ctx.strokeStyle = 'rgba(0, 242, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, -halfW);
        ctx.lineTo(len - 34, -halfW);
        ctx.lineTo(len - 34, -halfW * 1.28);
        ctx.lineTo(len, 0);
        ctx.lineTo(len - 34, halfW * 1.28);
        ctx.lineTo(len - 34, halfW);
        ctx.lineTo(20, halfW);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    } else if (skill.type === 'ground_aoe') {
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, skill.range);
        const gx = player.x + (dist > 0.01 ? (dx / dist) * clamped : 0);
        const gy = player.y + (dist > 0.01 ? (dy / dist) * clamped : 0);
        ctx.strokeStyle = 'rgba(0, 242, 255, 0.9)';
        ctx.fillStyle = 'rgba(0, 242, 255, 0.16)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(gx, gy, skill.radius, skill.radius * ISO_Y_SCALE, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    ctx.restore();
}
