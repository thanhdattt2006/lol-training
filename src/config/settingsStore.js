/**
 * Quản lý đọc/ghi cài đặt người chơi vào localStorage kèm thông báo thay đổi,
 * hỗ trợ clone sâu (slotQuickCast) và snapshot/restore cho Options Okay/Cancel.
 */
import { DEFAULT_SETTINGS } from './constants.js';

const STORAGE_KEY = 'lol_trainer_settings_v3';

export function cloneSettings(source = {}) {
    return {
        ...DEFAULT_SETTINGS,
        ...source,
        slotQuickCast: {
            ...DEFAULT_SETTINGS.slotQuickCast,
            ...(source.slotQuickCast || {})
        }
    };
}

export class SettingsStore {
    constructor() {
        this.settings = this.load();
        this.listeners = new Set();
    }

    load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                return cloneSettings(JSON.parse(raw));
            }
        } catch (err) {
            console.warn('Không thể tải cài đặt từ localStorage:', err);
        }
        return cloneSettings();
    }

    save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
        } catch (err) {
            console.warn('Không thể lưu cài đặt vào localStorage:', err);
        }
    }

    get() {
        return this.settings;
    }

    snapshot() {
        return cloneSettings(this.settings);
    }

    restoreSnapshot(snap) {
        if (!snap) return this.settings;
        this.settings = cloneSettings(snap);
        this.save();
        this.notify();
        return this.settings;
    }

    update(patch) {
        const nextQuickCast = patch.slotQuickCast
            ? { ...this.settings.slotQuickCast, ...patch.slotQuickCast }
            : this.settings.slotQuickCast;
        this.settings = { ...this.settings, ...patch, slotQuickCast: nextQuickCast };
        this.save();
        this.notify();
        return this.settings;
    }

    reset() {
        this.settings = cloneSettings();
        this.save();
        this.notify();
        return this.settings;
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    notify() {
        for (const listener of this.listeners) {
            listener(this.settings);
        }
    }
}

export const settingsStore = new SettingsStore();
