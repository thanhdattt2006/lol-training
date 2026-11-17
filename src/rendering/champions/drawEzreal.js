/**
 * Ezreal 2.5D Vector Fallback Art — aligned cleanly with src/assets/character/ezreal.png:
 * deep blue fur collar, cropped reddish-brown Explorer jacket over cream diamond tunic,
 * double studded belts, navy knee-padded trousers, and Ne'zuk Gauntlet with cyan arcane disc.
 */
function tracePoly(ctx, points, close = true) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    if (close) ctx.closePath();
}

function makeGrad(ctx, coords, stops) {
    const grad = ctx.createLinearGradient(...coords);
    for (const [offset, color] of stops) grad.addColorStop(offset, color);
    return grad;
}

function drawLegsAndBoots(ctx, dirY, stride) {
    for (let side = -1; side <= 1; side += 2) {
        const legOffset = side * stride;
        const lx = side * 7 - dirY * legOffset * 0.25;
        const ly = -20 + legOffset * 0.55;

        ctx.fillStyle = '#1d3557';
        ctx.strokeStyle = '#09121e';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(lx - 4.5, ly, 9, 14, 4);
        ctx.fill();
        ctx.stroke();

        // Dark charcoal knee pad
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(lx - 3.5, ly + 4, 7, 4);

        // Dark brown laced combat boot
        ctx.fillStyle = makeGrad(ctx, [lx - 5, ly + 8, lx + 5, ly + 20], [[0, '#462819'], [1, '#1d0f08']]);
        ctx.beginPath();
        ctx.roundRect(lx - 5, ly + 9, 10, 11, 3);
        ctx.fill();
        ctx.stroke();
    }
}

function drawFurCollarAndCoat(ctx, entity, dirX, dirY, angle, isCasting, castProg) {
    ctx.save();
    ctx.translate(isCasting ? -dirX * 3.5 : 0, 0);

    // Deep blue fur shoulder collar matching ezreal.png
    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : '#0f4c81';
    ctx.strokeStyle = '#07223b';
    ctx.lineWidth = 1.8;
    tracePoly(ctx, [[-19, -43], [-14, -52], [-6, -46], [6, -46], [14, -52], [19, -43], [14, -36], [-14, -36]]);
    ctx.fill();
    ctx.stroke();

    // Cream inner tunic with gold diamond chest embroidery
    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : '#e8e2d5';
    ctx.strokeStyle = '#6c6353';
    ctx.lineWidth = 1.4;
    tracePoly(ctx, [[-9, -43], [9, -43], [11, -17], [-11, -17]]);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#c89b3c';
    ctx.lineWidth = 1.4;
    tracePoly(ctx, [[0, -39], [3, -34], [0, -29], [-3, -34]]);
    ctx.stroke();

    // Cropped reddish-brown Explorer leather jacket
    const coatGrad = makeGrad(ctx, [-16, -44, 16, -24], [[0, '#7a301e'], [0.6, '#571e12'], [1, '#331008']]);
    ctx.fillStyle = entity.hitFlashTimer > 0 ? '#ffffff' : coatGrad;
    ctx.strokeStyle = '#200904';
    ctx.lineWidth = 1.8;
    tracePoly(ctx, [[-16, -44], [-5, -42], [-6, -25], [-14, -26]]);
    ctx.fill();
    ctx.stroke();
    tracePoly(ctx, [[16, -44], [5, -42], [6, -25], [14, -26]]);
    ctx.fill();
    ctx.stroke();

    // Double studded leather belts + silver buckle
    ctx.fillStyle = '#2d1c13';
    ctx.fillRect(-13, -21, 26, 4);
    ctx.fillRect(-13.5, -16.5, 27, 3.5);
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(-3, -21.5, 6, 5);

    // Right arm with fingerless dark glove
    const rArmX = isCasting ? -dirX * 10 - dirY * 10 : -dirY * 15;
    const rArmY = isCasting ? -35 - dirY * 6 : -33 + dirX * 5;
    ctx.fillStyle = '#1f242b';
    ctx.strokeStyle = '#090b0d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rArmX, rArmY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Left Ne'zuk golden gauntlet + cyan arcane shield disc
    ctx.save();
    ctx.translate(dirX * (isCasting ? 16 : 12) + dirY * 11, -34 + dirY * 9);
    ctx.rotate(angle);
    ctx.fillStyle = makeGrad(ctx, [-6, -8, 16, 8], [[0, '#ffe599'], [0.5, '#d4af37'], [1, '#6e4e0a']]);
    ctx.strokeStyle = '#3b2803';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-5, -7.5, 20, 15, 4);
    ctx.fill();
    ctx.stroke();

    const bowScale = isCasting ? (entity.castSlot === 'R' ? 1.85 : 1.45) : 1.0;
    const bowColor = isCasting && entity.castSlot === 'R' ? '#ffbe0b' : '#00e5ff';
    ctx.shadowColor = bowColor;
    ctx.shadowBlur = isCasting ? 22 : 12;
    ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
    ctx.strokeStyle = bowColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(10, 0, 11 * Math.min(1.4, bowScale), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isCasting) {
        const pullBack = -10 * castProg;
        ctx.strokeStyle = bowColor;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(4, 0, 19 * bowScale, -Math.PI * 0.48, Math.PI * 0.48);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.8;
        tracePoly(ctx, [[4, -19 * bowScale], [pullBack, 0], [4, 19 * bowScale]], false);
        ctx.stroke();
        tracePoly(ctx, [[pullBack, 0], [26 * bowScale, 0]], false);
        ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
}

function drawEzrealHead(ctx, dirX, dirY) {
    ctx.save();
    ctx.translate(dirX * 3, -55 + dirY * 2);
    const skinGrad = ctx.createRadialGradient(-2, -2, 2, 0, 0, 13);
    skinGrad.addColorStop(0, '#ffe8d1');
    skinGrad.addColorStop(1, '#e6b891');
    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = '#4a2c18';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 12.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cyan eyes & signature teal cheek markings
    ctx.fillStyle = '#00d9ff';
    ctx.beginPath();
    ctx.arc(-4 + dirX * 4, 0.5 + dirY * 2.2, 2.1, 0, Math.PI * 2);
    ctx.arc(4 + dirX * 4, 0.5 + dirY * 2.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#00d9ff';
    ctx.lineWidth = 1.6;
    tracePoly(ctx, [[-6 + dirX * 2, 4], [-3.5 + dirX * 2, 5.5]], false);
    ctx.stroke();
    tracePoly(ctx, [[6 + dirX * 2, 4], [3.5 + dirX * 2, 5.5]], false);
    ctx.stroke();

    ctx.fillStyle = makeGrad(ctx, [0, -25, 0, 6], [[0, '#fff599'], [0.45, '#f7c631'], [1, '#b8790e']]);
    ctx.strokeStyle = '#4d3002';
    ctx.lineWidth = 1.6;
    tracePoly(ctx, [
        [-13, -1], [-20, -9], [-13, -13], [-17, -22], [-6, -17],
        [-1, -26], [6, -17], [16, -23], [13, -13], [20, -8], [13, -1]
    ], false);
    ctx.quadraticCurveTo(0, -9, -13, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let s = -1; s <= 1; s += 2) {
        ctx.fillStyle = '#38d9f5';
        ctx.strokeStyle = '#8b5e34';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(s * 5.4, -8.5, 5, 3.6, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }
    ctx.restore();
}

export function drawEzreal(ctx, entity, elapsedTime) {
    const angle = entity.facingAngle;
    const stride = entity.isMoving ? Math.sin(entity.walkCycle) * 9 : 0;
    const isCasting = entity.castLockTimer > 0;
    const castProg = isCasting ? 1 - entity.castLockTimer / Math.max(0.01, entity.castTotalTime) : 0;
    drawLegsAndBoots(ctx, Math.sin(angle), stride);
    drawFurCollarAndCoat(ctx, entity, Math.cos(angle), Math.sin(angle), angle, isCasting, castProg);
    drawEzrealHead(ctx, Math.cos(angle), Math.sin(angle));
}
