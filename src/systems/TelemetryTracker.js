/**
 * Match Reflex Telemetry Tracker:
 * Measures average reaction time (ms) from enemy cast/launch to player evasion input,
 * left vs right sidestep bias, and per-caster dodge accuracy.
 */

export class TelemetryTracker {
    constructor() {
        this.reset();
    }

    reset() {
        this.reactionSamples = [];
        this.pendingThreatMs = 0;
        this.leftDodges = 0;
        this.rightDodges = 0;
        this.perCaster = {};
    }

    _ensureCaster(casterId) {
        const key = casterId || 'unknown';
        if (!this.perCaster[key]) {
            this.perCaster[key] = { dodged: 0, hit: 0 };
        }
        return this.perCaster[key];
    }

    onEnemyThreatSpawned(casterId, nowMs = performance.now()) {
        this.pendingThreatMs = nowMs;
        if (casterId) this._ensureCaster(casterId);
    }

    onPlayerEvasionInput(nowMs = performance.now()) {
        if (this.pendingThreatMs <= 0) return;
        const delta = nowMs - this.pendingThreatMs;
        this.pendingThreatMs = 0;
        if (delta >= 80 && delta <= 1200) {
            this.reactionSamples.push(Math.round(delta));
        }
    }

    recordDodge({ casterId = null, side = 0 } = {}) {
        if (side < 0) this.leftDodges++;
        else if (side > 0) this.rightDodges++;
        if (casterId) this._ensureCaster(casterId).dodged++;
    }

    recordHit(casterId = null) {
        if (casterId) this._ensureCaster(casterId).hit++;
    }

    getSummary() {
        const count = this.reactionSamples.length;
        const avgReactionMs = count > 0
            ? Math.round(this.reactionSamples.reduce((a, b) => a + b, 0) / count)
            : 0;

        const dirTotal = this.leftDodges + this.rightDodges;
        const leftPct = dirTotal > 0 ? Math.round((this.leftDodges / dirTotal) * 100) : 50;
        const rightPct = dirTotal > 0 ? 100 - leftPct : 50;

        let hardestCasterId = null;
        let lowestRate = 2;
        for (const [id, rec] of Object.entries(this.perCaster)) {
            const total = rec.dodged + rec.hit;
            if (total === 0) continue;
            const rate = rec.dodged / total;
            if (rate < lowestRate) {
                lowestRate = rate;
                hardestCasterId = id;
            }
        }

        return {
            avgReactionMs,
            reactionCount: count,
            leftDodges: this.leftDodges,
            rightDodges: this.rightDodges,
            leftPct,
            rightPct,
            hardestCasterId,
            hardestDodgePct: hardestCasterId ? Math.round(lowestRate * 100) : 100,
            perCaster: this.perCaster
        };
    }
}
