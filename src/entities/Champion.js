/**
 * Thực thể Tướng thuần trạng thái (Pure State Entity — không chứa logic vẽ Canvas hay DOM).
 * Áp dụng cho cả Tướng người chơi và Tướng mục tiêu AI (Yasuo / Zed) với chuẩn 5 HP.
 */

import { UNIT_HP, WORLD } from '../config/constants.js';

export class Champion {
    constructor(champConfig, { isPlayer = true, botVariant = 'yasuo' } = {}) {
        this.isMinion = false;
        this.config = champConfig;
        this.isPlayer = isPlayer;
        this.botVariant = botVariant;

        this.x = 0; this.y = isPlayer ? 110 : -110;
        this.targetX = this.x; this.targetY = this.y;
        this.facingAngle = isPlayer ? -Math.PI / 4 : Math.PI * 0.75;
        this.level = 1;
        this.maxHp = UNIT_HP.CHAMPION; this.hp = this.maxHp;
        this.maxMp = champConfig.baseMp || 100; this.mp = this.maxMp;
        this.shield = 0; this.shieldTimer = 0;
        this.baseMoveSpeed = champConfig.moveSpeed;
        this.hitboxRadius = champConfig.hitboxRadius;
        this.attackRange = champConfig.attackRange;
        this.isMoving = false; this.walkCycle = 0; this.hitFlashTimer = 0;
        this.cooldowns = { Q: 0, W: 0, E: 0, R: 0, D: 0, F: 0 };
        this.maxCooldowns = { Q: 1, W: 1, E: 1, R: 1, D: 1, F: 1 };
        this.autoAttackCooldown = 0;
        this.castLockTimer = 0; this.castTotalTime = 0; this.castSkillName = ''; this.castSlot = '';
        this.pendingCastCallback = null;
        this.rootTimer = 0; this.ccImmuneTimer = 0; this.recentHitGraceTimer = 0;
        this.slowTimer = 0; this.slowMultiplier = 0;
        this.speedBoostTimer = 0; this.speedBoostMultiplier = 0;
        this.passiveStacks = 0; this.passiveTimer = 0; this.qStacks = 0;
        this.rChargesLeft = 0; this.rChargeTimer = 0;
        this.activeTether = null; this.bufferedCommand = null;
        this.markedTimer = 0; this.markBonusDamage = 0;
        this.aiChangeDirTimer = 0; this.aiReactionCooldown = 0;
        this.name = isPlayer ? champConfig.name : (botVariant === 'zed' ? 'Zed' : 'Yasuo');
        this.portraitUrl = champConfig.portraitUrl;
    }

    setMoveTarget(tx, ty) {
        const rx = WORLD.ARENA_RX - 24; const ry = WORLD.ARENA_RY - 24;
        const norm = Math.hypot(tx / rx, ty / ry);
        if (norm > 1) { tx /= norm; ty /= norm; }
        this.targetX = tx; this.targetY = ty; this.isMoving = true;
        this.faceTowards(tx, ty);
    }

    stopMovement() { this.targetX = this.x; this.targetY = this.y; this.isMoving = false; }

    faceTowards(tx, ty) {
        const dx = tx - this.x; const dy = ty - this.y;
        if (Math.hypot(dx, dy) > 1) this.facingAngle = Math.atan2(dy, dx);
    }

    startCast(duration, skillName, slot, onComplete) {
        this.castLockTimer = duration; this.castTotalTime = duration;
        this.castSkillName = skillName; this.castSlot = slot || 'Q';
        this.pendingCastCallback = onComplete;
    }

    setBufferedCommand(cmd) { this.bufferedCommand = cmd ? { ...cmd, ttl: cmd.ttl ?? 0.20 } : null; }
    consumeBufferedCommand() { const cmd = this.bufferedCommand; this.bufferedCommand = null; return cmd; }
    clearBufferedCommand() { this.bufferedCommand = null; }

    applyMark(duration, bonusDamage) {
        this.markedTimer = duration;
        this.markBonusDamage = bonusDamage;
    }

    consumeMark() {
        if (this.markedTimer <= 0) return 0;
        const bonus = this.markBonusDamage;
        this.markedTimer = 0;
        this.markBonusDamage = 0;
        return bonus;
    }

    applyRoot(duration) {
        if (this.ccImmuneTimer > 0) return false;
        this.rootTimer = Math.max(this.rootTimer, duration);
        this.stopMovement();
        return true;
    }

    applySlow(multiplier, duration) {
        if (this.ccImmuneTimer > 0) return false;
        this.slowMultiplier = Math.max(this.slowMultiplier, multiplier);
        this.slowTimer = Math.max(this.slowTimer, duration);
        return true;
    }

    applyCleanse(immuneDuration = 1.8, speedBoost = 0.25, boostDuration = 1.4) {
        this.rootTimer = 0;
        this.slowTimer = 0;
        this.slowMultiplier = 0;
        this.activeTether = null;
        this.ccImmuneTimer = Math.max(this.ccImmuneTimer, immuneDuration);
        if (speedBoost > 0 && boostDuration > 0) this.applySpeedBoost(speedBoost, boostDuration);
    }

    applyShield(amount, duration) {
        this.shield = Math.max(this.shield, amount);
        this.shieldTimer = Math.max(this.shieldTimer, duration);
    }

    addShield(amount, duration, maxShield = 2) {
        this.shield = Math.min(maxShield, this.shield + amount);
        this.shieldTimer = duration;
    }

    addPassiveStack(maxStacks = 5, duration = 6.0) {
        this.passiveStacks = Math.min(maxStacks, this.passiveStacks + 1);
        this.passiveTimer = duration;
    }

    applySpeedBoost(multiplier, duration) {
        this.speedBoostMultiplier = multiplier;
        this.speedBoostTimer = duration;
    }

    takeDamage(rawAmount) {
        let dmg = Math.max(0, Math.round(rawAmount));
        if (this.shield > 0) {
            const absorbed = Math.min(this.shield, dmg);
            this.shield -= absorbed;
            dmg -= absorbed;
        }
        this.hp = Math.max(0, this.hp - dmg);
        if (dmg > 0) this.hitFlashTimer = 0.14;
        return dmg;
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + Math.round(amount));
    }

    getCurrentMoveSpeed() {
        if (this.rootTimer > 0 || this.activeTether) return 0;
        const boost = this.speedBoostTimer > 0 ? 1 + this.speedBoostMultiplier : 1;
        const slow = this.slowTimer > 0 ? Math.max(0.25, 1 - this.slowMultiplier) : 1;
        return this.baseMoveSpeed * boost * slow;
    }

    getCurrentAttackSpeed() {
        const base = this.config.attackSpeed || 0.95;
        const bonus = this.config.id === 'ezreal' && this.passiveStacks > 0 ? this.passiveStacks * 0.10 : 0;
        return base * (1 + bonus);
    }

    tickCooldowns(dt) {
        const slots = ['Q', 'W', 'E', 'R', 'D', 'F'];
        for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            if (this.cooldowns[s] > 0) this.cooldowns[s] = Math.max(0, this.cooldowns[s] - dt);
        }
        if (this.autoAttackCooldown > 0) this.autoAttackCooldown = Math.max(0, this.autoAttackCooldown - dt);
    }

    refundBasicCooldowns(seconds) {
        const slots = ['Q', 'W', 'E', 'R'];
        for (let i = 0; i < slots.length; i++) this.cooldowns[slots[i]] = Math.max(0, this.cooldowns[slots[i]] - seconds);
    }

    update(dt, { shouldTickCooldowns = false } = {}) {
        if (shouldTickCooldowns) this.tickCooldowns(dt);
        if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
        if (this.ccImmuneTimer > 0) this.ccImmuneTimer = Math.max(0, this.ccImmuneTimer - dt);
        if (this.recentHitGraceTimer > 0) this.recentHitGraceTimer = Math.max(0, this.recentHitGraceTimer - dt);
        if (this.rootTimer > 0) {
            this.rootTimer = Math.max(0, this.rootTimer - dt);
            if (this.rootTimer === 0) this.ccImmuneTimer = Math.max(this.ccImmuneTimer, 1.2);
        }
        if (this.slowTimer > 0) {
            this.slowTimer = Math.max(0, this.slowTimer - dt);
            if (this.slowTimer === 0) this.slowMultiplier = 0;
        }
        if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
        if (this.markedTimer > 0) this.markedTimer = Math.max(0, this.markedTimer - dt);
        if (this.passiveTimer > 0) {
            this.passiveTimer = Math.max(0, this.passiveTimer - dt);
            if (this.passiveTimer === 0) this.passiveStacks = 0;
        }
        if (this.rChargeTimer > 0) {
            this.rChargeTimer = Math.max(0, this.rChargeTimer - dt);
            if (this.rChargeTimer === 0 && this.rChargesLeft > 0) {
                this.rChargesLeft = 0;
                this.cooldowns.R = Math.max(this.cooldowns.R, 14.0);
                this.maxCooldowns.R = 14.0;
            }
        }
        if (this.shieldTimer > 0) {
            this.shieldTimer = Math.max(0, this.shieldTimer - dt);
            if (this.shieldTimer <= 0) this.shield = 0;
        }
        if (this.mp < this.maxMp) this.mp = Math.min(this.maxMp, this.mp + this.config.mpRegen * dt);

        if (this.bufferedCommand) {
            this.bufferedCommand.ttl -= dt;
            if (this.bufferedCommand.ttl <= 0) this.bufferedCommand = null;
        }
        if (this.castLockTimer > 0) {
            this.castLockTimer -= dt;
            if (this.castLockTimer <= 0) {
                this.castLockTimer = 0;
                const cb = this.pendingCastCallback;
                this.pendingCastCallback = null;
                if (cb) cb();
            }
        }

        if (this.isMoving && this.castLockTimer <= 0 && this.rootTimer <= 0 && !this.activeTether) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const dist = Math.hypot(dx, dy);
            const speed = this.getCurrentMoveSpeed();
            if (dist <= speed * dt || dist < 2) {
                this.x = this.targetX; this.y = this.targetY;
                this.isMoving = false; this.walkCycle = 0;
            } else {
                this.x += (dx / dist) * speed * dt;
                this.y += (dy / dist) * speed * dt;
                this.facingAngle = Math.atan2(dy, dx);
                this.walkCycle = (this.walkCycle + dt * 13) % (Math.PI * 2);
            }
        } else if (!this.isMoving) {
            this.walkCycle = 0;
        }
    }
}
