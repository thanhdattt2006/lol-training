/**
 * Phase 17 2.5D Top-Down Painted Champion & Perimeter Boss Renderers:
 * Ahri (9-tail fox mage), Pyke (Bilgewater ripper), Xerath (ascended lightning), Vel'Koz (Void eye).
 */

export function drawAhri(ctx, entity, elapsedTime) {
    const faceRight = Math.cos(entity.facingAngle) >= 0;
    ctx.save();
    ctx.scale(faceRight ? 1 : -1, 1);

    // Flowing translucent 9-tail fan behind Ahri
    for (let i = -3; i <= 3; i++) {
        const sway = Math.sin(elapsedTime * 5 + i * 0.6) * 4;
        ctx.save();
        ctx.translate(-8, -28);
        ctx.rotate(-0.65 + i * 0.22 + sway * 0.015);
        const grad = ctx.createLinearGradient(0, 0, -42, 0);
        grad.addColorStop(0, 'rgba(248, 250, 255, 0.92)');
        grad.addColorStop(1, 'rgba(128, 237, 255, 0.55)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(-22, 0, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // White & crimson Ionian dress
    ctx.fillStyle = '#f8f9fa';
    ctx.strokeStyle = '#c1121f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-12, -46); ctx.lineTo(12, -46); ctx.lineTo(16, -8); ctx.lineTo(-16, -8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Crimson sash & gold waist trim
    ctx.fillStyle = '#d90429';
    ctx.fillRect(-13, -34, 26, 7);

    // Head, dark hair & fox ears
    ctx.fillStyle = '#ffe5d9';
    ctx.beginPath(); ctx.arc(0, -56, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1b26';
    ctx.beginPath(); ctx.arc(0, -58, 12, Math.PI, Math.PI * 2); ctx.fill();
    // Fox ears
    ctx.beginPath();
    ctx.moveTo(-10, -64); ctx.lineTo(-14, -79); ctx.lineTo(-3, -68);
    ctx.moveTo(10, -64); ctx.lineTo(14, -79); ctx.lineTo(3, -68);
    ctx.fill();

    // Floating cyan Spirit Orb in right hand
    const orbY = -44 + Math.sin(elapsedTime * 6) * 3;
    ctx.fillStyle = '#48bfe3';
    ctx.beginPath(); ctx.arc(24, orbY, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(24, orbY, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

export function drawPyke(ctx, entity, elapsedTime) {
    const faceRight = Math.cos(entity.facingAngle) >= 0;
    ctx.save();
    ctx.scale(faceRight ? 1 : -1, 1);

    // Sea-green tattered cloak & dark armor
    ctx.fillStyle = '#102a2e';
    ctx.strokeStyle = '#2ec4b6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -48); ctx.lineTo(16, -48); ctx.lineTo(20, -6); ctx.lineTo(-22, -6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Shoulder bone spikes
    ctx.fillStyle = '#cbf3f0';
    ctx.beginPath();
    ctx.moveTo(-16, -48); ctx.lineTo(-26, -60); ctx.lineTo(-8, -50);
    ctx.moveTo(14, -48); ctx.lineTo(24, -58); ctx.lineTo(8, -50);
    ctx.fill();

    // Hooded head & skull bandana with glowing eyes
    ctx.fillStyle = '#1d3557';
    ctx.beginPath(); ctx.arc(0, -58, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2ec4b6';
    ctx.fillRect(2, -61, 6, 3);

    // Glowing Bone Skewer harpoon
    const thrust = entity.castLockTimer > 0 ? 10 : Math.sin(elapsedTime * 5) * 2;
    ctx.strokeStyle = '#2ec4b6';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(8, -36); ctx.lineTo(36 + thrust, -36); ctx.stroke();
    ctx.fillStyle = '#e0fbfc';
    ctx.beginPath();
    ctx.moveTo(46 + thrust, -36); ctx.lineTo(32 + thrust, -43); ctx.lineTo(32 + thrust, -29);
    ctx.closePath(); ctx.fill();
    ctx.restore();
}

export function drawXerath(ctx, entity, elapsedTime) {
    const floatY = Math.sin(elapsedTime * 4.5) * 4;
    ctx.save();
    ctx.translate(0, floatY);

    // Pure cyan arcane energy torso
    ctx.fillStyle = 'rgba(56, 243, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -76); ctx.lineTo(18, -46); ctx.lineTo(10, -10); ctx.lineTo(-10, -10); ctx.lineTo(-18, -46);
    ctx.closePath();
    ctx.fill();

    // Shattered golden-slate sarcophagus floating armor plates
    ctx.fillStyle = '#1b3a57';
    ctx.strokeStyle = '#c8aa6d';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-16, -56, 10, 22); ctx.strokeRect(-16, -56, 10, 22);
    ctx.fillRect(6, -56, 10, 22); ctx.strokeRect(6, -56, 10, 22);
    ctx.fillRect(-10, -72, 20, 12); ctx.strokeRect(-10, -72, 20, 12);

    // Glowing white arcane core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, -45, 7 + Math.sin(elapsedTime * 10) * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

export function drawVelkoz(ctx, entity, elapsedTime) {
    const floatY = Math.sin(elapsedTime * 3.8) * 5;
    ctx.save();
    ctx.translate(0, floatY);

    // 3 undulating violet Void tentacles
    ctx.strokeStyle = '#7209b7';
    ctx.lineWidth = 5;
    for (let i = -1; i <= 1; i++) {
        const wave = Math.sin(elapsedTime * 6 + i * 1.8) * 8;
        ctx.beginPath();
        ctx.moveTo(i * 12, -32);
        ctx.quadraticCurveTo(i * 22 + wave, -16, i * 16 - wave * 0.5, -2);
        ctx.stroke();
    }

    // Floating Void carapace dome
    ctx.fillStyle = '#5a189a';
    ctx.strokeStyle = '#f5d0fe';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -46, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Giant iconic golden Void Eye
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(Math.cos(entity.facingAngle) * 5, -46, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d90429';
    ctx.beginPath(); ctx.arc(Math.cos(entity.facingAngle) * 7, -46, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
