/**
 * Uniform lookup table mapping each skillshot visualStyle to its 2D vector renderer.
 */
function drawEzrealR(ctx, p) {
    ctx.strokeStyle = '#ffbe0b';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(-18, 0, p.radius * 0.92, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();

    ctx.strokeStyle = '#00f2ff';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(-12, 0, p.radius * 0.92, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-12, 0, p.radius * 0.92, -Math.PI * 0.38, Math.PI * 0.38);
    ctx.stroke();
}

function drawEzrealW(ctx, p, elapsedTime) {
    ctx.rotate(elapsedTime * 8);
    ctx.strokeStyle = '#ffbe0b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.55, 0, Math.PI * 1.5);
    ctx.stroke();
}

function drawBlitzQ(ctx) {
    ctx.fillStyle = '#ffbe0b';
    ctx.strokeStyle = '#4a3208';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-22, -14, 24, 28, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e09f3e';
    ctx.beginPath();
    ctx.moveTo(2, -16);
    ctx.lineTo(24, -22);
    ctx.lineTo(20, -8);
    ctx.lineTo(28, 0);
    ctx.lineTo(20, 8);
    ctx.lineTo(24, 22);
    ctx.lineTo(2, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

function drawThreshQ(ctx) {
    ctx.strokeStyle = '#00f5d4';
    ctx.fillStyle = '#1b4332';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(10, -28, 28, -4);
    ctx.quadraticCurveTo(12, -10, -4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(10, -4, 15, -Math.PI * 0.65, Math.PI * 0.25);
    ctx.stroke();
}

function drawNidaleeQ(ctx) {
    const wakeGrad = ctx.createLinearGradient(-68, 0, 32, 0);
    wakeGrad.addColorStop(0, 'rgba(82, 183, 136, 0)');
    wakeGrad.addColorStop(1, 'rgba(128, 255, 219, 0.45)');
    ctx.fillStyle = wakeGrad;
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(-68, -14);
    ctx.lineTo(-52, 0);
    ctx.lineTo(-68, 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#8d5524';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-54, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();

    ctx.fillStyle = '#80ffdb';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.lineTo(16, -9);
    ctx.lineTo(22, 0);
    ctx.lineTo(16, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

function drawMorganaQ(ctx, p) {
    ctx.fillStyle = '#5a189a';
    ctx.strokeStyle = '#e0aaff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(157, 78, 221, 0.78)';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-26, -p.radius * 0.95);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-26, p.radius * 0.95);
    ctx.closePath();
    ctx.fill();
}

function drawLuxQ(ctx, p, elapsedTime) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(elapsedTime * 7);
    ctx.strokeStyle = '#fff07c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.radius * 0.85, p.radius * 0.38, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0, p.radius * 0.38, p.radius * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
}

function drawEzrealQ(ctx, p) {
    const grad = ctx.createLinearGradient(-42, 0, 28, 0);
    grad.addColorStop(0, 'rgba(0, 242, 255, 0)');
    grad.addColorStop(0.5, p.color);
    grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(-10, -p.radius * 0.55);
    ctx.lineTo(-42, 0);
    ctx.lineTo(-10, p.radius * 0.55);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(-4, -p.radius * 0.25);
    ctx.lineTo(-22, 0);
    ctx.lineTo(-4, p.radius * 0.25);
    ctx.closePath();
    ctx.fill();
}

export const PROJECTILE_STYLE_RENDERERS = Object.freeze({
    ezreal_r: drawEzrealR,
    ezreal_w: drawEzrealW,
    blitz_q: drawBlitzQ,
    thresh_q: drawThreshQ,
    nidalee_q: drawNidaleeQ,
    morgana_q: drawMorganaQ,
    lux_q: drawLuxQ,
    ezreal_q: drawEzrealQ
});
