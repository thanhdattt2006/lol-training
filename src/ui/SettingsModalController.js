/**
 * Controls the Hextech OPTIONS Modal (5 sidebar tabs: HOTKEYS, VIDEO, SOUND,
 * INTERFACE, GAME), draft snapshot rollback on Cancel/[X], Okay save, Restore Defaults,
 * and Exit/Restart match actions.
 */
import { settingsStore } from '../config/settingsStore.js';
import { HotkeysTabController } from './HotkeysTabController.js';

export const RANGE_CONTROLS = Object.freeze([
    { id: 'start-cursor-sens', valId: 'val-start-sens', key: 'cursorSensitivity', fmt: (v) => `${Number(v).toFixed(2)}x` },
    { id: 'set-cursor-sens', valId: 'val-cursor-sens', key: 'cursorSensitivity', fmt: (v) => `${Number(v).toFixed(2)}x` },
    { id: 'set-cursor-scale', valId: 'val-cursor-scale', key: 'cursorScale', fmt: (v) => `${Math.round(v * 100)}%` },
    { id: 'set-brightness', valId: 'val-brightness', key: 'brightness', fmt: (v) => `${Math.round((v ?? 1) * 100)}%` },
    { id: 'set-contrast', valId: 'val-contrast', key: 'contrast', fmt: (v) => `${Math.round((v ?? 1) * 100)}%` },
    { id: 'set-saturation', valId: 'val-saturation', key: 'saturation', fmt: (v) => `${Math.round((v ?? 1) * 100)}%` },
    { id: 'set-hud-scale', valId: 'val-hud-scale', key: 'hudScale', fmt: (v) => `${Math.round((v ?? 1) * 100)}%` },
    { id: 'set-minimap-scale', valId: 'val-minimap-scale', key: 'minimapScale', fmt: (v) => `${Math.round((v ?? 1) * 100)}%` },
    { id: 'set-cam-pan', valId: 'val-cam-pan', key: 'cameraPanSpeed', fmt: (v) => `${Math.round(v * 100)}%` },
    { id: 'set-cam-pitch', valId: 'val-cam-pitch', key: 'cameraZoom', fmt: (v) => `${Math.round((v || 1) * 100)}%` },
    { id: 'set-sfx-vol', valId: 'val-sfx-vol', key: 'sfxVolume', fmt: (v) => `${Math.round(v * 100)}%` }
]);

const CHECKBOX_CONTROLS = Object.freeze([
    { id: 'set-cam-locked', key: 'cameraLocked' },
    { id: 'set-attack-cursor', key: 'attackMoveOnCursor' },
    { id: 'set-colorblind', key: 'colorblindMode' },
    { id: 'set-raw-input', key: 'rawInputSensitivity' },
    { id: 'set-show-hitbox', key: 'showHitbox' },
    { id: 'set-show-range', key: 'showAttackRange' },
    { id: 'set-high-gfx', key: 'highGraphics' },
    { id: 'set-sfx-muted', key: 'sfxMuted' }
]);

const TAB_HEADINGS = Object.freeze({
    hotkeys: 'Phím Tắt & Chế Độ Tung Chiêu',
    video: 'Hình Ảnh, FPS & Màu Sắc',
    sound: 'Âm Thanh Hiệu Ứng',
    interface: 'Giao Diện, HUD & Con Trỏ',
    game: 'Trận Đấu & Tốc Độ Camera'
});

export class SettingsModalController {
    constructor({
        cursorController = null,
        onPauseChange = null,
        onExitToLobby = null,
        onRestartMatch = null,
        isMatchRunning = () => false
    } = {}) {
        this.cursorController = cursorController;
        this.onPauseChange = onPauseChange;
        this.onExitToLobby = onExitToLobby;
        this.onRestartMatch = onRestartMatch;
        this.isMatchRunning = isMatchRunning;

        this.hotkeysTab = new HotkeysTabController();
        this.modal = null;
        this.headingEl = null;
        this.activeTab = 'hotkeys';
        this.openSnapshot = null;
    }

    init() {
        if (typeof document === 'undefined') return;
        this.modal = document.getElementById('settings-modal');
        this.headingEl = document.getElementById('options-tab-heading');
        this.hotkeysTab.init();

        document.querySelectorAll('.lol-tab-btn').forEach((btn) => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab || 'hotkeys'));
        });

        for (const cfg of RANGE_CONTROLS) {
            document.getElementById(cfg.id)?.addEventListener('input', (e) => {
                settingsStore.update({ [cfg.key]: parseFloat(e.target.value) });
            });
        }
        for (const cfg of CHECKBOX_CONTROLS) {
            document.getElementById(cfg.id)?.addEventListener('change', (e) => {
                settingsStore.update({ [cfg.key]: e.target.checked });
            });
        }
        document.querySelectorAll('.fps-choice-btn').forEach((btn) => {
            btn.addEventListener('click', () => settingsStore.update({ fpsCap: Number(btn.dataset.fps) || 0 }));
        });

        document.getElementById('btn-open-settings-top')?.addEventListener('click', () => this.toggle());
        document.getElementById('btn-open-settings-start')?.addEventListener('click', () => this.toggle());
        document.getElementById('btn-reset-settings')?.addEventListener('click', () => settingsStore.reset());
        document.getElementById('btn-options-okay')?.addEventListener('click', () => this.confirmAndClose());
        document.getElementById('btn-options-cancel')?.addEventListener('click', () => this.cancelAndClose());
        document.getElementById('btn-options-x')?.addEventListener('click', () => this.cancelAndClose());

        document.getElementById('btn-options-exit')?.addEventListener('click', () => {
            this.openSnapshot = null;
            this.hide();
            this.onExitToLobby?.();
        });
        document.getElementById('btn-options-restart')?.addEventListener('click', () => {
            this.openSnapshot = null;
            this.hide();
            this.onRestartMatch?.();
        });

        this.switchTab(this.activeTab);
    }

    switchTab(tabId) {
        this.activeTab = TAB_HEADINGS[tabId] ? tabId : 'hotkeys';
        document.querySelectorAll('.lol-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === this.activeTab));
        document.querySelectorAll('.lol-tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.tab === this.activeTab));
        if (this.headingEl) this.headingEl.textContent = TAB_HEADINGS[this.activeTab];
    }

    sync(s = settingsStore.get()) {
        for (const cfg of RANGE_CONTROLS) {
            const input = document.getElementById(cfg.id);
            const label = document.getElementById(cfg.valId);
            if (input) input.value = s[cfg.key] ?? 1.0;
            if (label) label.textContent = cfg.fmt(s[cfg.key] ?? 1.0);
        }
        for (const cfg of CHECKBOX_CONTROLS) {
            const chk = document.getElementById(cfg.id);
            if (chk) chk.checked = Boolean(s[cfg.key]);
        }
        document.querySelectorAll('.fps-choice-btn').forEach((btn) => {
            btn.classList.toggle('active', Number(btn.dataset.fps || 0) === Number(s.fpsCap || 0));
        });
        this.hotkeysTab.sync(s);
    }

    hide() {
        this.modal?.classList.add('hidden');
        if (this.cursorController) {
            this.cursorController.isMenuOpen = !this.isMatchRunning();
        }
    }

    open() {
        if (!this.modal) return;
        this.openSnapshot = settingsStore.snapshot();
        this.sync(settingsStore.get());
        const inMatch = Boolean(this.isMatchRunning());
        document.querySelectorAll('.lol-match-only').forEach((el) => el.classList.toggle('hidden', !inMatch));
        this.modal.classList.remove('hidden');
        if (this.cursorController) this.cursorController.isMenuOpen = true;
        this.onPauseChange?.(true);
        if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    }

    confirmAndClose() {
        this.openSnapshot = null;
        this._finishClose();
    }

    cancelAndClose() {
        if (this.openSnapshot) {
            settingsStore.restoreSnapshot(this.openSnapshot);
            this.openSnapshot = null;
        }
        this._finishClose();
    }

    _finishClose() {
        this.hide();
        if (this.isMatchRunning()) {
            this.onPauseChange?.(false);
            if (settingsStore.get().rawInputSensitivity && document.body?.requestPointerLock) {
                document.body.requestPointerLock();
            }
        }
    }

    toggle() {
        if (!this.modal) return;
        if (this.modal.classList.contains('hidden')) {
            this.open();
        } else {
            this.cancelAndClose();
        }
    }
}
