/**
 * Blitzcrank 2.5D Isometric Vector Art (heavy steam-golem brass torso, furnace chest,
 * 3-claw Rocket Grab right hand pulling back during Q windup).
 */
export function drawBlitzcrank(ctx, entity) {
    const angle = entity.facingAngle;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const stride = entity.isMoving ? Math.sin(entity.walkCycle) * 7 : 0;
    const isCasting = entity.castLockTimer > 0;

    ctx.fillStyle = '#495057';
    ctx.strokeStyle = '#212529';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -15 + stride * 0.4, 11, 15, 3);
    ctx.roundRect(3, -15 - stride * 0.4, 11, 15, 3);
    ctx.fill();
    ctx.stroke();

    const bodyGrad = ctx.createRadialGradient(-6, -34, 4, 0, -28, 26);
    bodyGrad.addColorStop(0, '#fff3b0');
    bodyGrad.addColorStop(0.45, '#f59f00');
    bodyGrad.addColorStop(1, '#7c4d03');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#2b1b00';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -28, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff6b00';
    ctx.shadowColor = '#ff9e00';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(-9 + dirX * 5, -31 + dirY * 3, 18, 8, 3);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#2b1b00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3 + dirX * 5, -31 + dirY * 3);
    ctx.lineTo(-3 + dirX * 5, -23 + dirY * 3);
    ctx.moveTo(3 + dirX * 5, -31 + dirY * 3);
    ctx.lineTo(3 + dirX * 5, -23 + dirY * 3);
    ctx.stroke();

    ctx.save();
    ctx.translate(-dirY * 22, -28 + dirX * 10);
    ctx.fillStyle = '#e09f3e';
    ctx.strokeStyle = '#2b1b00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    const pullBack = isCasting ? -12 : 12;
    ctx.translate(dirX * pullBack + dirY * 20, -28 + dirY * pullBack);
    ctx.rotate(angle);

    if (isCasting) {
        ctx.shadowColor = '#00f2ff';
        ctx.shadowBlur = 20;
    }

    ctx.fillStyle = '#ffbe0b';
    ctx.strokeStyle = '#2b1b00';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-8, -11, 18, 22, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#adb5bd';
    ctx.beginPath();
    ctx.moveTo(10, -11);
    ctx.lineTo(22, -14);
    ctx.lineTo(18, -4);
    ctx.lineTo(24, 0);
    ctx.lineTo(18, 4);
    ctx.lineTo(22, 14);
    ctx.lineTo(10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 4, -48);
    ctx.fillStyle = '#f59f00';
    ctx.strokeStyle = '#2b1b00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#00f2ff';
    ctx.shadowColor = '#00f2ff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-4 + dirX * 3, 0, 3, 0, Math.PI * 2);
    ctx.arc(4 + dirX * 3, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
