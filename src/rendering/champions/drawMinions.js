/**
 * Chaos Minion 2.5D Vector Art (Melee 4 HP & Caster 3 HP).
 */
export function drawMeleeMinion(ctx, entity) {
    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : '#9b1b30';
    ctx.strokeStyle = '#2b0910';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-14, -28, 28, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c92a42';
    ctx.strokeStyle = '#e6b84c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.lineTo(0, -40);
    ctx.lineTo(13, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(-4, -24, 2, 0, Math.PI * 2);
    ctx.arc(4, -24, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3d405b';
    ctx.strokeStyle = '#f4a261';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-20, -24, 12, 18, 3);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#adb5bd';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, -14);
    ctx.lineTo(22, -28);
    ctx.stroke();
}

export function drawCasterMinion(ctx, entity) {
    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : '#721422';
    ctx.strokeStyle = '#24060a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-11, -24, 22, 20, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b51736';
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-13, -21);
    ctx.lineTo(2, -39);
    ctx.lineTo(13, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, -8);
    ctx.lineTo(17, -28);
    ctx.stroke();

    ctx.fillStyle = '#ff6b6b';
    ctx.shadowColor = '#ff2a55';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(17, -30, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

export function drawMinionArt(ctx, entity) {
    if (entity.type === 'melee') {
        drawMeleeMinion(ctx, entity);
    } else {
        drawCasterMinion(ctx, entity);
    }
}
