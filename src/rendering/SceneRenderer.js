/**
 * Orchestrates the 2.5D scene pass order: camera -> terrain -> skill indicator
 * -> ground hazards -> Y-sorted entities -> brush overlays -> projectiles & VFX.
 */
import { renderChampion, renderMinion, renderPerimeterCaster } from './EntityRenderer.js';
import { MapRenderer } from './MapRenderer.js';
import { renderSkillIndicator } from './SkillIndicatorRenderer.js';
import { VfxRenderer } from './VfxRenderer.js';

export class SceneRenderer {
    constructor({ mapRenderer = null } = {}) {
        this.mapRenderer = mapRenderer || new MapRenderer();
        this._queue = [];
    }

    init() {
        this.mapRenderer.init();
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
            if (!perimeterCasters[i].isInBush) queue.push({ kind: 'caster', entity: perimeterCasters[i] });
        }
        for (let i = 0; i < minions.length; i++) {
            if (minions[i].hp > 0) queue.push({ kind: 'minion', entity: minions[i] });
        }
        if (player) queue.push({ kind: 'player', entity: player });
        for (let i = 0; i < enemies.length; i++) {
            if (enemies[i].hp > 0) queue.push({ kind: 'enemy', entity: enemies[i] });
        }

        queue.sort((a, b) => a.entity.y - b.entity.y);

        for (let i = 0; i < queue.length; i++) {
            const item = queue[i];
            if (item.kind === 'caster') {
                renderPerimeterCaster(ctx, item.entity, elapsedTime);
            } else if (item.kind === 'minion') {
                renderMinion(ctx, item.entity, showHitbox, elapsedTime);
            } else if (item.kind === 'player') {
                renderChampion(ctx, item.entity, elapsedTime, { showHitbox, showAttackRange, isSpaceHighlighted, colorblindMode });
            } else {
                renderChampion(ctx, item.entity, elapsedTime, { showHitbox, showAttackRange: false, isSpaceHighlighted: false, colorblindMode });
            }
        }

        this.mapRenderer.renderBrushOverlays(ctx, elapsedTime);

        if (combatSystem) {
            VfxRenderer.renderProjectilesAndEffects(ctx, combatSystem, elapsedTime, player);
        }

        ctx.restore();
    }
}
