/**
 * Nidalee 2.5D Isometric Vector Art (fur boots, leopard-spotted hunter attire,
 * Javelin spear pull-back during Q windup, braided ponytail + tribal cheek marks).
 */
export function drawNidalee(ctx, entity) {
    const angle = entity.facingAngle;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const stride = entity.isMoving ? Math.sin(entity.walkCycle) * 8 : 0;
    const isCasting = entity.castLockTimer > 0;

    ctx.fillStyle = '#c68642';
    ctx.strokeStyle = '#4a2c11';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-8 - stride * 0.25, -18 + stride * 0.45, 7, 16, 3);
    ctx.roundRect(1 + stride * 0.25, -18 - stride * 0.45, 7, 16, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(-9 - stride * 0.25, -10 + stride * 0.45, 9, 4);
    ctx.fillRect(0 + stride * 0.25, -10 - stride * 0.45, 9, 4);

    ctx.fillStyle = '#e09f3e';
    ctx.strokeStyle = '#5c3317';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-12, -42, 24, 24, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5c3317';
    ctx.beginPath();
    ctx.arc(-5, -34, 2, 0, Math.PI * 2);
    ctx.arc(4, -30, 2.2, 0, Math.PI * 2);
    ctx.arc(-3, -24, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    const spearPull = isCasting ? -16 : 8;
    ctx.translate(dirX * spearPull + dirY * 14, -36 + dirY * spearPull);
    ctx.rotate(angle);

    ctx.strokeStyle = '#8d5524';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(34, 0);
    ctx.stroke();

    ctx.shadowColor = '#52b788';
    ctx.shadowBlur = isCasting ? 22 : 10;
    ctx.fillStyle = isCasting ? '#80ffdb' : '#ffd166';
    ctx.strokeStyle = '#1b4332';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(48, 0);
    ctx.lineTo(30, -6.5);
    ctx.lineTo(34, 0);
    ctx.lineTo(30, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 3, -53 + dirY * 2);

    ctx.fillStyle = '#3d2314';
    ctx.beginPath();
    ctx.ellipse(-dirX * 10, 6, 12, 6, angle, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d99b66';
    ctx.strokeStyle = '#4a2c11';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, 3);
    ctx.lineTo(-3, 2);
    ctx.moveTo(3, 2);
    ctx.lineTo(7, 3);
    ctx.stroke();

    ctx.fillStyle = '#52b788';
    ctx.beginPath();
    ctx.arc(-4 + dirX * 3, 0, 2, 0, Math.PI * 2);
    ctx.arc(4 + dirX * 3, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3d2314';
    ctx.beginPath();
    ctx.arc(0, -4, 12.2, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();

    ctx.strokeStyle = '#f8f9fa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(9, -6);
    ctx.stroke();
    ctx.restore();
}
