/**
 * GPU-accelerated LoL Custom Cursor backed by real PNG assets (Modern & Legacy
 * pointers + crimson attack swords), exact pixel hotspot alignment, and zero-DOM-thrash updates.
 */
import { settingsStore } from '../config/settingsStore.js';
import { resolveCursorPreset } from './cursorPresets.js';

export class CursorController {
    constructor() {
        const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const h = typeof window !== 'undefined' ? window.innerHeight : 720;
        this.x = w / 2;
        this.y = h / 2;
        this.rawX = this.x;
        this.rawY = this.y;

        this.style = 'modern';
        this.state = 'default';
        this.sensitivity = 1.0;
        this.rawInputMode = false;
        this.scale = 1.0;
        this.isMenuOpen = true;

        this.el = null;
        this.imgEl = null;
        this._activePreset = resolveCursorPreset('modern', 'default');
        this._unsubSettings = null;

        this._onMouseMove = (e) => this.handleMouseMove(e);
        this._onResize = () => this.handleResize();
    }

    init(settings = settingsStore.get()) {
        if (typeof document === 'undefined' || typeof window === 'undefined') return;
        this.el = document.getElementById('lol-cursor');
        this.ensureImgNode();
        this.applySettings(settings);

        window.addEventListener('mousemove', this._onMouseMove);
        window.addEventListener('resize', this._onResize);
        this._unsubSettings = settingsStore.subscribe((next) => this.applySettings(next));

        this.renderIcon();
        this.updateTransform();
    }

    ensureImgNode() {
        if (!this.el) return;
        let img = this.el.querySelector('#lol-cursor-img');
        if (!img) {
            this.el.innerHTML = '';
            img = document.createElement('img');
            img.id = 'lol-cursor-img';
            img.alt = 'LoL Cursor';
            img.draggable = false;
            this.el.appendChild(img);
        }
        this.imgEl = img;
    }

    destroy() {
        if (typeof window !== 'undefined') {
            window.removeEventListener('mousemove', this._onMouseMove);
            window.removeEventListener('resize', this._onResize);
        }
        if (this._unsubSettings) {
            this._unsubSettings();
            this._unsubSettings = null;
        }
    }

    handleMouseMove(e) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        if (document.pointerLockElement) {
            this.x += e.movementX * this.sensitivity;
            this.y += e.movementY * this.sensitivity;
        } else {
            this.rawX = e.clientX;
            this.rawY = e.clientY;
            if (this.isMenuOpen || Math.abs(this.sensitivity - 1.0) < 0.02) {
                this.x = e.clientX;
                this.y = e.clientY;
            } else {
                const cx = vw * 0.5;
                const cy = vh * 0.5;
                this.x = cx + (e.clientX - cx) * this.sensitivity;
                this.y = cy + (e.clientY - cy) * this.sensitivity;
            }
        }

        this.x = Math.max(2, Math.min(vw - 2, this.x));
        this.y = Math.max(2, Math.min(vh - 2, this.y));
        this.updateTransform();
    }

    handleResize() {
        this.x = Math.min(this.x, window.innerWidth - 2);
        this.y = Math.min(this.y, window.innerHeight - 2);
        this.updateTransform();
    }

    applySettings(settings) {
        if (!settings) return;
        const prevStyle = this.style;
        this.style = settings.cursorStyle || 'modern';
        this.sensitivity = parseFloat(settings.cursorSensitivity) || 1.0;
        this.rawInputMode = Boolean(settings.rawInputSensitivity);
        this.scale = parseFloat(settings.cursorScale) || 1.0;

        if (prevStyle !== this.style) {
            this.renderIcon();
        }
        this.updateTransform();
    }

    setState(newState) {
        if (this.state === newState) return;
        this.state = newState;
        this.renderIcon();
        this.updateTransform();
    }

    renderIcon() {
        const preset = resolveCursorPreset(this.style, this.state);
        this._activePreset = preset;
        if (!this.el) return;

        if (!this.imgEl) this.ensureImgNode();
        if (this.imgEl && this.imgEl.src !== preset.src) {
            this.imgEl.src = preset.src;
        }
        this.el.style.width = `${preset.size}px`;
        this.el.style.height = `${preset.size}px`;
        this.el.dataset.hotspot = preset.hotspotType;
        this.el.dataset.cursorState = this.state;
    }

    updateTransform() {
        if (!this.el) return;
        const preset = this._activePreset;
        const offsetX = -preset.size * preset.hotspotX * this.scale;
        const offsetY = -preset.size * preset.hotspotY * this.scale;
        this.el.style.transform = `translate3d(${this.x + offsetX}px, ${this.y + offsetY}px, 0) scale(${this.scale})`;
    }
}
