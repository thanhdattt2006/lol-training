/**
 * Thresh 2.5D Isometric Vector Art (Shadow Isles mist, tattered coat, glowing soul
 * lantern, overhead spinning Death Sentence scythe during Q windup, spectral skull).
 */
export function drawThresh(ctx, entity, elapsedTime) {
    const angle = entity.facingAngle;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const isCasting = entity.castLockTimer > 0;

    const mistGrad = ctx.createRadialGradient(0, -8, 4, 0, -8, 34);
    mistGrad.addColorStop(0, 'rgba(0, 245, 212, 0.38)');
    mistGrad.addColorStop(1, 'rgba(0, 245, 212, 0)');
    ctx.fillStyle = mistGrad;
    ctx.beginPath();
    ctx.ellipse(0, -6, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const coatGrad = ctx.createLinearGradient(0, -45, 0, 0);
    coatGrad.addColorStop(0, '#133c36');
    coatGrad.addColorStop(1, '#071715');
    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -44);
    ctx.lineTo(14, -44);
    ctx.lineTo(19, -2);
    ctx.lineTo(-19, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1b4332';
    ctx.strokeStyle = '#52b788';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-15, -41, 8, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(15, -41, 8, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(-dirY * 18, -24 + Math.sin(elapsedTime * 5) * 3);
    ctx.strokeStyle = '#74c69d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 0);
    ctx.stroke();

    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#00f5d4';
    ctx.strokeStyle = '#1b4332';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-5, 0, 10, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    if (isCasting) {
        ctx.translate(0, -48);
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.55)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 22, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(elapsedTime * 22);
        ctx.strokeStyle = '#95d5b2';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(28, 0);
        ctx.stroke();

        ctx.shadowColor = '#00f5d4';
        ctx.shadowBlur = 18;
        ctx.strokeStyle = '#00f5d4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(26, 0, 12, -Math.PI * 0.4, Math.PI * 0.6);
        ctx.stroke();
    } else {
        ctx.translate(dirX * 14 + dirY * 12, -32);
        ctx.rotate(angle);
        ctx.strokeStyle = '#00f5d4';
        ctx.shadowColor = '#00f5d4';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(10, 0, 11, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 3, -55);
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#00f5d4';
    ctx.strokeStyle = '#081c15';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#80ffdb';
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-15, -18);
    ctx.lineTo(-4, -10);
    ctx.lineTo(0, -21);
    ctx.lineTo(4, -10);
    ctx.lineTo(15, -18);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#081c15';
    ctx.beginPath();
    ctx.arc(-4 + dirX * 2, 1, 2.5, 0, Math.PI * 2);
    ctx.arc(4 + dirX * 2, 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
