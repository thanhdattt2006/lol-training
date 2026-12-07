/**
 * Thực thể Tướng Địch đi tuần vòng quanh vành đai Đường Giữa
 * (Lux, Morgana, Blitzcrank, Thresh, Nidalee) kèm trạng thái Niệm Chiêu & Ẩn Thân Bụi Cỏ.
 */

import { WORLD } from '../config/constants.js';
import { getPerimeterCasterConfig } from '../data/perimeterCasters.data.js';

export class PerimeterCaster {
    constructor(champId, startAngle, orbitDir = 1) {
        const config = getPerimeterCasterConfig(champId);
        this.champId = config.id;
        this.config = config;
        this.name = config.name;
        this.portraitUrl = config.portraitUrl;

        this.orbitAngle = startAngle;
        this.orbitDir = orbitDir;
        this.angularSpeed = 0.26 + Math.random() * 0.08;
        this.dirChangeTimer = 5.0 + Math.random() * 5.0;

        this.x = Math.cos(this.orbitAngle) * WORLD.PATROL_RX;
        this.y = Math.sin(this.orbitAngle) * WORLD.PATROL_RY;
        this.facingAngle = this.orbitAngle + (this.orbitDir > 0 ? Math.PI / 2 : -Math.PI / 2);

        this.isMoving = true;
        this.walkCycle = Math.random() * Math.PI * 2;
        this.isInBush = false;
        this.hitFlashTimer = 0;

        this.castLockTimer = 0;
        this.castTotalTime = 0;
        this.castSlot = 'Q';
        this.castSpellName = '';
        this.hideAimDuringWindup = false;
        this.pendingAimX = 0;
        this.pendingAimY = 0;
        this.pendingFireCallback = null;
        this.tetherLockTimer = 0;
    }

    /**
     * Dừng đi tuần và bắt đầu đếm ngược Cast Windup.
     * Nếu `hideAim: true` (Thresh Q), giữ nguyên hướng mặt lúc đang đi cho tới khi phóng móc.
     */
    beginCast(windupDuration, slot, spellName, targetX, targetY, onFire, { hideAim = false } = {}) {
        this.isMoving = false;
        this.hideAimDuringWindup = Boolean(hideAim);
        this.pendingAimX = targetX;
        this.pendingAimY = targetY;
        if (!this.hideAimDuringWindup) {
            this.facingAngle = Math.atan2(targetY - this.y, targetX - this.x);
        }
        this.castLockTimer = windupDuration;
        this.castTotalTime = windupDuration;
        this.castSlot = slot;
        this.castSpellName = spellName;
        this.pendingFireCallback = onFire;
    }

    get isBusyCasting() {
        return this.castLockTimer > 0 || this.tetherLockTimer > 0;
    }

    updateOrbit(dt) {
        if (this.castLockTimer > 0) {
            this.castLockTimer -= dt;
            if (this.castLockTimer <= 0) {
                this.castLockTimer = 0;
                this.facingAngle = Math.atan2(this.pendingAimY - this.y, this.pendingAimX - this.x);
                this.hideAimDuringWindup = false;
                this.isMoving = this.tetherLockTimer <= 0;
                if (this.pendingFireCallback) {
                    const cb = this.pendingFireCallback;
                    this.pendingFireCallback = null;
                    cb();
                }
            }
            return;
        }

        if (this.tetherLockTimer > 0) {
            this.tetherLockTimer = Math.max(0, this.tetherLockTimer - dt);
            this.isMoving = false;
            return;
        }
        this.isMoving = true;

        this.dirChangeTimer -= dt;
        if (this.dirChangeTimer <= 0) {
            this.dirChangeTimer = 6.0 + Math.random() * 6.0;
            if (Math.random() < 0.35) this.orbitDir *= -1;
        }

        const prevX = this.x;
        const prevY = this.y;

        this.orbitAngle += this.orbitDir * this.angularSpeed * dt;
        this.x = Math.cos(this.orbitAngle) * WORLD.PATROL_RX;
        this.y = Math.sin(this.orbitAngle) * WORLD.PATROL_RY;

        const dx = this.x - prevX;
        const dy = this.y - prevY;
        if (Math.hypot(dx, dy) > 0.05) {
            this.facingAngle = Math.atan2(dy, dx);
        }
        this.walkCycle += dt * 11;
    }
}
