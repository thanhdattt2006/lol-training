/**
 * Các lớp Thực thể Kỹ năng / Đạn bay thuần trạng thái:
 * LinearProjectile, GroundZone (hỗ trợ pha bay + Recast E2), LaserBeam, HomingBolt & BoomerangProjectile.
 */

export class LinearProjectile {
    constructor(opts) {
        const dx = opts.targetX - opts.x;
        const dy = opts.targetY - opts.y;
        const len = Math.hypot(dx, dy) || 1;
        const dirX = dx / len;
        const dirY = dy / len;

        this.type = 'linear';
        this.x = opts.x;
        this.y = opts.y;
        this.prevX = opts.x;
        this.prevY = opts.y;
        this.startX = opts.x;
        this.startY = opts.y;
        this.casterEntity = opts.casterEntity || null;

        this.speed = opts.speed ?? 1050;
        this.vx = dirX * this.speed;
        this.vy = dirY * this.speed;
        this.angle = Math.atan2(dirY, dirX);
        this.range = opts.range ?? 650;
        this.traveled = 0;
        this.radius = opts.radius ?? 34;

        this.damage = opts.damage ?? 1;
        this.longRangeBonusDamage = opts.longRangeBonusDamage ?? 0;
        this.longRangeThreshold = opts.longRangeThreshold ?? 480;
        this.color = opts.color ?? '#00f2ff';
        this.secondaryColor = opts.secondaryColor ?? '#ffffff';
        this.visualStyle = opts.visualStyle ?? 'ezreal_q';

        this.isPlayerOwned = Boolean(opts.isPlayerOwned);
        this.pierceAll = Boolean(opts.pierceAll);
        this.pierceMinions = Boolean(opts.pierceMinions);
        this.maxTargets = opts.maxTargets ?? 1;
        this.appliesMark = Boolean(opts.appliesMark);
        this.markBonusDamage = opts.markBonusDamage ?? 1;
        this.markDuration = opts.markDuration ?? 4.5;
        this.detonatesMark = Boolean(opts.detonatesMark);
        this.cdrRefundOnHit = opts.cdrRefundOnHit ?? 0;
        this.rootDuration = opts.rootDuration ?? 0;
        this.pullDistance = opts.pullDistance ?? 0;
        this.pullMode = opts.pullMode ?? null;
        this.pullSpeed = opts.pullSpeed ?? 1450;
        this.pullStopOffset = opts.pullStopOffset ?? 76;
        this.tugDuration = opts.tugDuration ?? 1.35;
        this.tugSpeed = opts.tugSpeed ?? 315;
        this.splitAngle = opts.splitAngle ?? 0;
        this.splitRange = opts.splitRange ?? 440;
        this.splitSpeed = opts.splitSpeed ?? 840;
        this.hasSplit = Boolean(opts.hasSplit);
        this.casterId = opts.casterEntity?.champId ?? opts.casterId ?? null;
        this.skillName = opts.skillName ?? '';

        this.hitEntities = new Set();
        this.minPlayerDist = 9999;
        this.dodgeCounted = false;
        this.trailTimer = 0;
    }
}

export class GroundZone {
    constructor(opts) {
        this.type = 'ground_aoe';
        this.x = opts.x;
        this.y = opts.y;
        this.radius = opts.radius ?? 145;
        this.delay = opts.delay ?? 0.72;
        this.timer = 0;

        this.travelSpeed = opts.travelSpeed ?? 0;
        this.orbX = opts.startX ?? opts.x;
        this.orbY = opts.startY ?? opts.y;
        const travelDist = Math.hypot(this.x - this.orbX, this.y - this.orbY);
        this.isTraveling = this.travelSpeed > 0 && travelDist > 8;
        this.slowMultiplier = opts.slowMultiplier ?? 0;
        this.recastSlot = opts.recastSlot ?? null;
        this.pendingRecast = false;

        this.damage = opts.damage ?? 1;
        this.color = opts.color ?? '#ffe66d';
        this.secondaryColor = opts.secondaryColor ?? '#ffffff';
        this.isPlayerOwned = Boolean(opts.isPlayerOwned);
        this.appliesMark = Boolean(opts.appliesMark);
        this.markBonusDamage = opts.markBonusDamage ?? 1;
        this.markDuration = opts.markDuration ?? 4.5;
        this.casterId = opts.casterEntity?.champId ?? opts.casterId ?? null;
        this.skillName = opts.skillName ?? '';
        this.wasPlayerInside = false;
    }
}

export class LaserBeam {
    constructor(opts) {
        const dx = opts.targetX - opts.x;
        const dy = opts.targetY - opts.y;
        const len = Math.hypot(dx, dy) || 1;

        this.type = 'laser_line';
        this.x = opts.x;
        this.y = opts.y;
        this.dirX = dx / len;
        this.dirY = dy / len;
        this.angle = Math.atan2(this.dirY, this.dirX);

        this.radius = opts.radius ?? 42;
        this.length = opts.length ?? 1450;
        this.delay = opts.delay ?? 1.00;
        this.timer = 0;
        this.fired = false;
        this.postFireTimer = 0;

        this.damage = opts.damage ?? 2;
        this.color = opts.color ?? '#ff1e56';
        this.secondaryColor = opts.secondaryColor ?? '#fff5b8';
        this.isPlayerOwned = Boolean(opts.isPlayerOwned);
        this.detonatesMark = Boolean(opts.detonatesMark);
        this.appliesMark = Boolean(opts.appliesMark);
        this.markBonusDamage = opts.markBonusDamage ?? 1;
        this.markDuration = opts.markDuration ?? 4.5;
        this.casterId = opts.casterEntity?.champId ?? opts.casterId ?? null;
        this.skillName = opts.skillName ?? '';
        this.wasPlayerInside = false;
    }
}

export class HomingBolt {
    constructor(opts) {
        this.type = 'homing';
        this.x = opts.x;
        this.y = opts.y;
        this.targetEntity = opts.targetEntity;
        this.speed = opts.speed ?? 1080;
        this.damage = opts.damage ?? 1;
        this.color = opts.color ?? '#ffe066';
        this.detonatesMark = opts.detonatesMark !== undefined ? Boolean(opts.detonatesMark) : true;
        this.label = opts.label ?? 'AA';
    }
}

export class BoomerangProjectile {
    constructor(opts) {
        const dx = opts.targetX - opts.x;
        const dy = opts.targetY - opts.y;
        const len = Math.hypot(dx, dy) || 1;

        this.type = 'boomerang';
        this.x = opts.x;
        this.y = opts.y;
        this.dirX = dx / len;
        this.dirY = dy / len;
        this.angle = Math.atan2(this.dirY, this.dirX);
        this.spinAngle = 0;
        this.speed = opts.speed ?? 1150;
        this.returnSpeed = opts.returnSpeed ?? 1250;
        this.range = opts.range ?? 620;
        this.traveled = 0;
        this.returning = false;
        this.radius = opts.radius ?? 34;

        this.shieldAmount = opts.shieldAmount ?? 1;
        this.maxShield = opts.maxShield ?? 2;
        this.shieldDuration = opts.shieldDuration ?? 3.5;
        this.color = opts.color ?? '#90f1ef';
        this.secondaryColor = opts.secondaryColor ?? '#fff3b0';
        this.visualStyle = opts.visualStyle ?? 'lux_w';
        this.isPlayerOwned = true;
    }
}
