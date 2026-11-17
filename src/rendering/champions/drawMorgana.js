/**
 * Morgana 2.5D Isometric Vector Art (4 Fallen Angel wings, gothic violet gown,
 * chestplate, Dark Binding orb windup, barbed crown + glowing violet eyes).
 */
export function drawMorgana(ctx, entity, elapsedTime) {
    const angle = entity.facingAngle;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const isCasting = entity.castLockTimer > 0;
    const wingSpread = isCasting ? 1.35 : 1.0 + Math.sin(elapsedTime * 4.5) * 0.08;

    ctx.save();
    ctx.translate(0, -36);
    for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.scale(side * wingSpread, wingSpread);

        const wingGrad = ctx.createLinearGradient(0, 0, 38, -24);
        wingGrad.addColorStop(0, '#3c096c');
        wingGrad.addColorStop(0.6, '#7b2cbf');
        wingGrad.addColorStop(1, '#c77dff');
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = '#10002b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.quadraticCurveTo(22, -26, 40, -18);
        ctx.lineTo(32, -6);
        ctx.lineTo(37, 2);
        ctx.quadraticCurveTo(18, 6, 4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#5a189a';
        ctx.beginPath();
        ctx.moveTo(4, 4);
        ctx.quadraticCurveTo(18, 16, 28, 14);
        ctx.lineTo(20, 22);
        ctx.quadraticCurveTo(8, 16, 2, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();

    const dressGrad = ctx.createLinearGradient(0, -28, 0, 2);
    dressGrad.addColorStop(0, '#3c096c');
    dressGrad.addColorStop(0.6, '#240046');
    dressGrad.addColorStop(1, '#10002b');
    ctx.fillStyle = dressGrad;
    ctx.strokeStyle = '#9d4edd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.lineTo(12, -26);
    ctx.lineTo(22, 0);
    ctx.quadraticCurveTo(0, 6, -22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5a189a';
    ctx.strokeStyle = '#e0aaff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-12, -45, 24, 21, 5);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(dirX * (isCasting ? 18 : 11), -34 + dirY * 8);
    if (isCasting) {
        ctx.shadowColor = '#c77dff';
        ctx.shadowBlur = 22;
        ctx.fillStyle = '#7b2cbf';
        ctx.strokeStyle = '#e0aaff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    } else {
        ctx.fillStyle = '#e0aaff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 3, -55 + dirY * 2);

    ctx.fillStyle = '#e5d4ed';
    ctx.strokeStyle = '#3c096c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#240046';
    ctx.beginPath();
    ctx.arc(0, -3, 12.8, Math.PI * 0.8, Math.PI * 2.2);
    ctx.fill();

    ctx.fillStyle = '#10002b';
    ctx.strokeStyle = '#c77dff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.lineTo(-6, -16);
    ctx.lineTo(0, -11);
    ctx.lineTo(6, -16);
    ctx.lineTo(10, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e0aaff';
    ctx.shadowColor = '#c77dff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-4 + dirX * 3, 1, 2.2, 0, Math.PI * 2);
    ctx.arc(4 + dirX * 3, 1, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
