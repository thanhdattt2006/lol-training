/**
 * Mid-Lane Target Champions 2.5D Vector Art (Yasuo & Zed, 5 HP).
 */
export function drawYasuo(ctx, entity, elapsedTime) {
    const dirX = Math.cos(entity.facingAngle);
    const dirY = Math.sin(entity.facingAngle);

    ctx.save();
    ctx.strokeStyle = 'rgba(144, 224, 239, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -24, 34, 18, elapsedTime * 3, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : '#1b263b';
    ctx.strokeStyle = '#0d131f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -42, 28, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2ec4b6';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-12, -38, 9, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(dirX * 12, -30 + dirY * 8);
    ctx.rotate(entity.facingAngle);
    ctx.strokeStyle = '#e2e8f0';
    ctx.shadowColor = '#90e0ef';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(38, -6);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 3, -52);
    ctx.fillStyle = '#eac09e';
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#14213d';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-18, -24);
    ctx.lineTo(-4, -20);
    ctx.lineTo(2, -30);
    ctx.lineTo(10, -18);
    ctx.lineTo(17, -22);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

export function drawZed(ctx, entity, elapsedTime) {
    const dirX = Math.cos(entity.facingAngle);
    const dirY = Math.sin(entity.facingAngle);

    ctx.save();
    ctx.translate(0, -38);
    ctx.rotate(elapsedTime * 5);
    ctx.strokeStyle = '#ff2a55';
    ctx.fillStyle = '#adb5bd';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(6, -24);
        ctx.lineTo(0, -30);
        ctx.lineTo(-6, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : '#2b2d42';
    ctx.strokeStyle = '#ef233c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -42, 28, 30, 5);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(dirX * 14, -30 + dirY * 8);
    ctx.rotate(entity.facingAngle);
    ctx.fillStyle = '#f8f9fa';
    ctx.strokeStyle = '#ff2a55';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(28, -14);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(28, 14);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 3, -52);
    ctx.fillStyle = '#343a40';
    ctx.strokeStyle = '#adb5bd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff0a54';
    ctx.shadowColor = '#ff0a54';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(-4, 0, 3.5, 1.8, 0.2, 0, Math.PI * 2);
    ctx.ellipse(4, 0, 3.5, 1.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
