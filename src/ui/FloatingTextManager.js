/**
 * Manages GPU-accelerated floating combat text overlays using ObjectPool
 * to recycle DOM nodes without allocation churn.
 */
import { eventBus } from '../core/EventBus.js';
import { ObjectPool } from '../core/ObjectPool.js';

export class FloatingTextManager {
    constructor() {
        this.layer = null;
        this.activeItems = [];
        this.pool = new ObjectPool(
            () => ({
                el: typeof document !== 'undefined' ? document.createElement('div') : null,
                worldX: 0,
                worldY: 0,
                age: 0,
                maxAge: 0.9
            }),
            (item) => {
                if (item.el && item.el.parentNode) {
                    item.el.parentNode.removeChild(item.el);
                }
            },
            16,
            64
        );
        this._unsub = null;
    }

    init() {
        if (typeof document !== 'undefined') {
            this.layer = document.getElementById('floating-layer');
            if (this.layer) this.layer.innerHTML = '';
        }
        if (!this._unsub) {
            this._unsub = eventBus.on('floatingText', (payload) => {
                if (payload) this.spawn(payload.x, payload.y, payload.text, payload.color, payload.isBig);
            });
        }
    }

    destroy() {
        if (this._unsub) {
            this._unsub();
            this._unsub = null;
        }
        this.clear();
    }

    clear() {
        this.pool.releaseAll(this.activeItems);
        if (this.layer) this.layer.innerHTML = '';
    }

    spawn(worldX, worldY, text, color = '#ffffff', isBig = false) {
        if (!this.layer) return;
        const item = this.pool.acquire();
        if (!item.el) item.el = document.createElement('div');

        item.worldX = worldX;
        item.worldY = worldY;
        item.age = 0;
        item.maxAge = 0.9;

        const el = item.el;
        el.className = isBig ? 'floating-text big' : 'floating-text';
        el.textContent = text;
        el.style.color = color;
        el.style.opacity = '1';

        this.layer.appendChild(el);
        this.activeItems.push(item);
    }

    update(dt, camera) {
        if (!camera) return;
        for (let i = this.activeItems.length - 1; i >= 0; i--) {
            const ft = this.activeItems[i];
            ft.age += dt;
            ft.worldY -= dt * 45;
            if (ft.age >= ft.maxAge) {
                this.pool.release(ft);
                this.activeItems.splice(i, 1);
                continue;
            }
            if (ft.el) {
                const pos = camera.worldToScreen(ft.worldX, ft.worldY);
                ft.el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
                ft.el.style.opacity = String(1 - Math.pow(ft.age / ft.maxAge, 2));
            }
        }
    }
}
