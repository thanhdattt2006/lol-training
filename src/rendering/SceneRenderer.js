/**
 * Orchestrates the 2.5D scene pass order with zero per-frame object allocations:
 * camera -> terrain -> skill indicator -> ground hazards -> Y-sorted entities -> brushes -> VFX.
 */
import { renderChampion, renderMinion, renderPerimeterCaster } from './EntityRenderer.js';
import { MapRenderer } from './MapRenderer.js';
import { renderSkillIndicator } from './SkillIndicatorRenderer.js';
import { VfxRenderer } from './VfxRenderer.js';

function compareQueueY(a, b) {
    return a.entity.y - b.entity.y;
}

export class SceneRenderer {
    constructor({ mapRenderer = null } = {}) {
        this.mapRenderer = mapRenderer || new MapRenderer();
        this._queue = [];
        this._queuePool = [];
        this._playerOpts = { showHitbox: false, showAttackRange: false, isSpaceHighlighted: false, colorblindMode: false };
        this._enemyOpts = { showHitbox: false, showAttackRange: false, isSpaceHighlighted: false, colorblindMode: false };
    }

    init() {
        this.mapRenderer.init();
    }

    _enqueue(kind, entity) {
        const idx = this._queue.length;
        let slot = this._queuePool[idx];
        if (!slot) {
            slot = { kind, entity };
            this._queuePool[idx] = slot;
        } else {
            slot.kind = kind;
            slot.entity = entity;
        }
        this._queue.push(slot);
    }

    render(ctx, canvas, camera, state) {
        const {
            elapsedTime = 0,
            player = null,
            enemies = [],
            minions = [],
            perimeterCasters = [],
            combatSystem = null,
            activeIndicatorSkill = null,
            cursorWorld = null,
            showHitbox = false,
            showAttackRange = false,
            isSpaceHighlighted = false,
            colorblindMode = false
        } = state;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#071117';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        camera.applyTransform(ctx);

        this.mapRenderer.renderTerrain(ctx);

        if (activeIndicatorSkill && player && cursorWorld) {
            renderSkillIndicator(ctx, player, cursorWorld.x, cursorWorld.y, activeIndicatorSkill);
        }

        if (combatSystem) {
            VfxRenderer.renderGroundHazards(ctx, combatSystem, elapsedTime);
        }

        const queue = this._queue;
        queue.length = 0;

        for (let i = 0; i < perimeterCasters.length; i++) {
            if (!perimeterCasters[i].isInBush) this._enqueue('caster', perimeterCasters[i]);
        }
        for (let i = 0; i < minions.length; i++) {
            if (minions[i].hp > 0) this._enqueue('minion', minions[i]);
        }
        if (player) this._enqueue('player', player);
        for (let i = 0; i < enemies.length; i++) {
            if (enemies[i].hp > 0) this._enqueue('enemy', enemies[i]);
        }

        queue.sort(compareQueueY);

        const pOpts = this._playerOpts;
        pOpts.showHitbox = showHitbox; pOpts.showAttackRange = showAttackRange;
        pOpts.isSpaceHighlighted = isSpaceHighlighted; pOpts.colorblindMode = colorblindMode;

        const eOpts = this._enemyOpts;
        eOpts.showHitbox = showHitbox; eOpts.colorblindMode = colorblindMode;

        for (let i = 0; i < queue.length; i++) {
            const item = queue[i];
            if (item.kind === 'caster') renderPerimeterCaster(ctx, item.entity, elapsedTime);
            else if (item.kind === 'minion') renderMinion(ctx, item.entity, showHitbox, elapsedTime);
            else if (item.kind === 'player') renderChampion(ctx, item.entity, elapsedTime, pOpts);
            else renderChampion(ctx, item.entity, elapsedTime, eOpts);
        }

        this.mapRenderer.renderBrushOverlays(ctx, elapsedTime);

        if (combatSystem) {
            VfxRenderer.renderProjectilesAndEffects(ctx, combatSystem, elapsedTime, player);
        }

        ctx.restore();
    }
}
