/**
 * Manages FPS-cap frame pacing (30/40/60/80/120/Unlimited), hardware-accelerated
 * canvas brightness/contrast/saturation CSS filters, HUD/minimap scales, and Colorblind Mode.
 */
export const FPS_CAP_PRESETS = Object.freeze([30, 40, 60, 80, 120, 0]);

export function buildCanvasFilter(s = {}) {
    const brightness = Number.isFinite(s.brightness) ? s.brightness : 1;
    const contrast = Number.isFinite(s.contrast) ? s.contrast : 1;
    const saturation = Number.isFinite(s.saturation) ? s.saturation : 1;

    if (
        Math.abs(brightness - 1) < 0.005 &&
        Math.abs(contrast - 1) < 0.005 &&
        Math.abs(saturation - 1) < 0.005
    ) {
        return '';
    }
    return `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${saturation.toFixed(2)})`;
}

export function applyDisplaySettings(s = {}) {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('canvas-container');
    if (container) {
        container.style.filter = buildCanvasFilter(s);
    }
    const root = document.documentElement;
    if (root?.style) {
        root.style.setProperty('--hud-scale', String(s.hudScale ?? 1));
        root.style.setProperty('--minimap-scale', String(s.minimapScale ?? 1));
    }
    document.body?.classList.toggle('colorblind-mode', Boolean(s.colorblindMode));
}

export class FramePacer {
    constructor(lastTickTime = 0) {
        this.gridAnchor = lastTickTime;
        this.lastRenderTime = lastTickTime;
    }

    reset(now) {
        this.gridAnchor = now;
        this.lastRenderTime = now;
    }

    /**
     * Returns true wall-clock dt (seconds, clamped <= 0.05) if this tick should render
     * under fpsCap, or null when throttled. Uses drift-free gridAnchor + real lastRenderTime.
     */
    consume(now, fpsCap = 0) {
        const cap = Number(fpsCap) || 0;
        if (cap > 0) {
            const minFrameMs = 1000 / cap;
            const gridElapsed = now - this.gridAnchor;
            const jitterAllowance = Math.min(1.5, minFrameMs * 0.08);
            if (gridElapsed + jitterAllowance < minFrameMs) {
                return null;
            }
            this.gridAnchor = gridElapsed > minFrameMs * 2 ? now : this.gridAnchor + minFrameMs;
        } else {
            this.gridAnchor = now;
        }

        const dt = Math.min(Math.max(0, (now - this.lastRenderTime) / 1000), 0.05);
        this.lastRenderTime = now;
        return dt;
    }
}
