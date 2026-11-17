/**
 * Quản lý Camera 2.5D: Trượt mượt theo tướng (Locked / Space Held),
 * lia camera cạnh màn hình (Unlocked) và chuyển đổi tọa độ Screen <-> World.
 */

import { CAMERA_CONFIG } from '../config/constants.js';

export class Camera2D {
    constructor(viewportWidth = window.innerWidth, viewportHeight = window.innerHeight) {
        this.x = 0;
        this.y = 0;
        this.zoom = 1.0;
        this.viewportWidth = viewportWidth;
        this.viewportHeight = viewportHeight;
    }

    setViewport(width, height) {
        this.viewportWidth = width;
        this.viewportHeight = height;
    }

    setZoom(zoom) {
        this.zoom = zoom || 1.0;
    }

    reset(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    /**
     * Cập nhật vị trí camera theo khung hình.
     * Khi khóa camera hoặc giữ phím Space sẽ lerp mượt mà, không gây giật khung hình.
     */
    update(dt, {
        targetX = 0,
        targetY = 0,
        cursorX = 0,
        cursorY = 0,
        isLocked = true,
        isSpaceHeld = false,
        isRunning = false,
        isPaused = false,
        panSpeed = 1.0
    }) {
        if (isLocked || isSpaceHeld || !isRunning || isPaused) {
            const goalX = targetX * CAMERA_CONFIG.LOCK_FOLLOW_FACTOR;
            const goalY = targetY * CAMERA_CONFIG.LOCK_FOLLOW_FACTOR;
            // Frame-rate independent exponential smoothing across 30-144+ FPS
            const lerpAlpha = dt > 0
                ? 1 - Math.exp(-(CAMERA_CONFIG.LERP_SPEED || 8) * dt)
                : 1;

            this.x += (goalX - this.x) * lerpAlpha;
            this.y += (goalY - this.y) * lerpAlpha;
            return;
        }

        const margin = CAMERA_CONFIG.PAN_MARGIN;
        const speed = CAMERA_CONFIG.BASE_PAN_SPEED * (panSpeed || 1.0);

        if (cursorX < margin) this.x -= speed * dt;
        if (cursorX > this.viewportWidth - margin) this.x += speed * dt;
        if (cursorY < margin) this.y -= speed * dt;
        if (cursorY > this.viewportHeight - margin) this.y += speed * dt;

        this.x = Math.max(-CAMERA_CONFIG.MAX_PAN_X, Math.min(CAMERA_CONFIG.MAX_PAN_X, this.x));
        this.y = Math.max(-CAMERA_CONFIG.MAX_PAN_Y, Math.min(CAMERA_CONFIG.MAX_PAN_Y, this.y));
    }

    screenToWorld(sx, sy) {
        return {
            x: (sx - this.viewportWidth * 0.5) / this.zoom + this.x,
            y: (sy - this.viewportHeight * 0.5) / this.zoom + this.y
        };
    }

    worldToScreen(wx, wy) {
        return {
            x: (wx - this.x) * this.zoom + this.viewportWidth * 0.5,
            y: (wy - this.y) * this.zoom + this.viewportHeight * 0.5
        };
    }

    applyTransform(ctx) {
        ctx.translate(this.viewportWidth * 0.5, this.viewportHeight * 0.5);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.x, -this.y);
    }
}
