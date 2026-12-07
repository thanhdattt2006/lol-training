/**
 * Thực thể Lính Đường Giữa thuần trạng thái (Pure State Entity).
 * - Lính Cận Chiến (melee): 4 HP
 * - Lính Đánh Xa (caster): 3 HP
 */

import { UNIT_HP } from '../config/constants.js';

export class Minion {
    constructor(type = 'melee', x = 0, y = 0) {
        this.isMinion = true;
        this.type = type;
        this.maxHp = type === 'melee' ? UNIT_HP.MELEE_MINION : UNIT_HP.CASTER_MINION;
        this.hp = this.maxHp;

        this.x = x;
        this.y = y;
        this.homeX = x;
        this.homeY = y;
        this.targetX = x;
        this.targetY = y;
        this.facingAngle = Math.PI * 0.75;

        this.moveSpeed = 85;
        this.hitboxRadius = type === 'melee' ? 24 : 21;
        this.walkCycle = Math.random() * Math.PI * 2;
        this.patrolTimer = Math.random() * 1.5;

        this.hitFlashTimer = 0;
        this.rootTimer = 0;
        this.slowTimer = 0;
        this.slowMultiplier = 0;
        this.markedTimer = 0;
        this.markBonusDamage = 0;
    }

    takeDamage(amount) {
        const dmg = Math.max(0, Math.round(amount));
        this.hp = Math.max(0, this.hp - dmg);
        this.hitFlashTimer = 0.12;
        return dmg;
    }

    applyRoot(duration) {
        this.rootTimer = Math.max(this.rootTimer, duration);
    }

    applySlow(multiplier, duration) {
        this.slowMultiplier = Math.max(this.slowMultiplier, multiplier);
        this.slowTimer = Math.max(this.slowTimer, duration);
    }

    applyMark(duration, bonus) {
        this.markedTimer = duration;
        this.markBonusDamage = bonus;
    }

    consumeMark() {
        if (this.markedTimer <= 0) return 0;
        const bonus = this.markBonusDamage;
        this.markedTimer = 0;
        this.markBonusDamage = 0;
        return bonus;
    }

    update(dt) {
        if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
        if (this.rootTimer > 0) this.rootTimer = Math.max(0, this.rootTimer - dt);
        if (this.slowTimer > 0) {
            this.slowTimer = Math.max(0, this.slowTimer - dt);
            if (this.slowTimer === 0) this.slowMultiplier = 0;
        }
        if (this.markedTimer > 0) this.markedTimer = Math.max(0, this.markedTimer - dt);

        if (this.rootTimer > 0) return;

        this.patrolTimer -= dt;
        if (this.patrolTimer <= 0) {
            this.patrolTimer = 1.6 + Math.random() * 1.4;
            const angle = Math.random() * Math.PI * 2;
            const radius = 14 + Math.random() * 22;
            this.targetX = this.homeX + Math.cos(angle) * radius;
            this.targetY = this.homeY + Math.sin(angle) * radius;
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2) {
            const effSpeed = this.moveSpeed * (this.slowTimer > 0 ? Math.max(0.25, 1 - this.slowMultiplier) : 1);
            const step = Math.min(dist, effSpeed * dt);
            this.x += (dx / dist) * step;
            this.y += (dy / dist) * step;
            this.walkCycle += dt * 9;
        }
    }
}
