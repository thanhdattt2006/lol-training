/**
 * ObjectPool tái sử dụng đối tượng tần suất cao (Particles, GrassRustles, ClickIndicators)
 * nhằm hạn chế cấp phát bộ nhớ mới và tránh GC spikes trong vòng lặp 60-144 FPS.
 */

export class ObjectPool {
    /**
     * @param {() => any} factoryFn Hàm tạo đối tượng mới khi kho rỗng
     * @param {(item: any) => void} [resetFn] Hàm đặt lại trạng thái khi thu hồi
     * @param {number} [initialSize=0] Số đối tượng khởi tạo trước
     * @param {number} [maxSize=512] Giới hạn tối đa giữ lại trong kho
     */
    constructor(factoryFn, resetFn = null, initialSize = 0, maxSize = 512) {
        this.factoryFn = factoryFn;
        this.resetFn = resetFn;
        this.maxSize = maxSize;
        this.pool = [];
        this.totalCreated = 0;

        if (initialSize > 0) {
            this.preallocate(initialSize);
        }
    }

    preallocate(count) {
        const target = Math.min(count, this.maxSize);
        while (this.pool.length < target) {
            this.pool.push(this.factoryFn());
            this.totalCreated++;
        }
    }

    acquire() {
        if (this.pool.length > 0) {
            return this.pool.pop();
        }
        this.totalCreated++;
        return this.factoryFn();
    }

    release(item) {
        if (!item) return;
        if (this.resetFn) {
            this.resetFn(item);
        }
        if (this.pool.length < this.maxSize) {
            this.pool.push(item);
        }
    }

    releaseAll(activeList) {
        while (activeList.length > 0) {
            this.release(activeList.pop());
        }
    }

    get availableCount() {
        return this.pool.length;
    }

    clear() {
        this.pool.length = 0;
    }
}
