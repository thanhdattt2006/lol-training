/**
 * Hệ thống Pub/Sub EventBus giúp các module giao tiếp lỏng (decoupled),
 * không phụ thuộc chéo giữa Systems, Audio và UI.
 */

export class EventBus {
    constructor() {
        this.listeners = new Map();
    }

    /**
     * Đăng ký lắng nghe một sự kiện; trả về hàm hủy đăng ký.
     * @param {string} event
     * @param {(payload: any) => void} handler
     */
    on(event, handler) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(handler);
        return () => this.off(event, handler);
    }

    /**
     * Đăng ký lắng nghe một lần duy nhất.
     * @param {string} event
     * @param {(payload: any) => void} handler
     */
    once(event, handler) {
        const unsubscribe = this.on(event, (payload) => {
            unsubscribe();
            handler(payload);
        });
        return unsubscribe;
    }

    off(event, handler) {
        const set = this.listeners.get(event);
        if (!set) return;
        set.delete(handler);
        if (set.size === 0) {
            this.listeners.delete(event);
        }
    }

    emit(event, payload) {
        const set = this.listeners.get(event);
        if (!set || set.size === 0) return;

        const snapshot = Array.from(set);
        for (let i = 0; i < snapshot.length; i++) {
            snapshot[i](payload);
        }
    }

    clear(event) {
        if (event) {
            this.listeners.delete(event);
        } else {
            this.listeners.clear();
        }
    }
}

export const eventBus = new EventBus();
