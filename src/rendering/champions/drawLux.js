/**
 * Lux 2.5D Isometric Vector Art (Demacian silk cape, royal battle skirt,
 * silver/gold armor, dual-ended Light Staff, blonde hair + crown).
 */
export function drawLux(ctx, entity, elapsedTime) {
    const angle = entity.facingAngle;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const stride = entity.isMoving ? Math.sin(entity.walkCycle) * 7 : 0;
    const isCasting = entity.castLockTimer > 0;

    ctx.save();
    ctx.translate(0, -35);
    ctx.rotate(angle + Math.PI + Math.sin(elapsedTime * 5) * 0.12);
    const capeGrad = ctx.createLinearGradient(0, 0, 32, 0);
    capeGrad.addColorStop(0, '#ffffff');
    capeGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = capeGrad;
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(30, -16);
    ctx.lineTo(28, 16);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-8 - stride * 0.2, -16 + stride * 0.4, 7, 14, 3);
    ctx.roundRect(1 + stride * 0.2, -16 - stride * 0.4, 7, 14, 3);
    ctx.fill();
    ctx.stroke();

    const skirtGrad = ctx.createLinearGradient(0, -26, 0, -8);
    skirtGrad.addColorStop(0, '#1e40af');
    skirtGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = skirtGrad;
    ctx.strokeStyle = '#e6b84c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.lineTo(13, -24);
    ctx.lineTo(19, -8);
    ctx.lineTo(-19, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const armorGrad = ctx.createLinearGradient(-13, -44, 13, -22);
    armorGrad.addColorStop(0, '#ffffff');
    armorGrad.addColorStop(0.6, '#e2e8f0');
    armorGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : armorGrad;
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-13, -44, 26, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5c542';
    ctx.beginPath();
    ctx.moveTo(-9, -36);
    ctx.lineTo(0, -29);
    ctx.lineTo(9, -36);
    ctx.lineTo(0, -39);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    const staffExtend = isCasting ? 20 : 13;
    ctx.translate(dirX * staffExtend + dirY * 10, -33 + dirY * 8);
    ctx.rotate(isCasting ? angle : angle + Math.PI * 0.38);

    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();

    const glowColor = isCasting && entity.castSlot === 'R' ? '#ff4d8d' : '#fff07c';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isCasting ? 24 : 12;
    ctx.strokeStyle = '#fff799';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(32, 0, isCasting ? 9 : 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(32, 0, isCasting ? 6 : 3.5, 0, Math.PI * 2);
    ctx.arc(-25, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(dirX * 3, -54 + dirY * 2);

    ctx.fillStyle = '#f7c631';
    ctx.strokeStyle = '#9c6908';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-dirX * 6, 6, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe8d4';
    ctx.strokeStyle = '#5c3c24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const luxHairGrad = ctx.createLinearGradient(0, -16, 0, 4);
    luxHairGrad.addColorStop(0, '#fff599');
    luxHairGrad.addColorStop(1, '#eab308');
    ctx.fillStyle = luxHairGrad;
    ctx.beginPath();
    ctx.arc(0, -3, 12.8, Math.PI * 0.82, Math.PI * 2.18);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -6, 10.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
}
