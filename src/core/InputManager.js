/**
 * Handles mouse movement/clicks, Spacebar anti-focus + lock follow,
 * Quick / Quick-with-Indicator / Normal skill casting, S-stop, A-attack-move,
 * Y-camera lock, C-hitbox toggle, and rolling 15-second APM calculation.
 */
import { settingsStore } from '../config/settingsStore.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { eventBus } from './EventBus.js';

const SLOT_KEYS = Object.freeze({ KeyQ: 'Q', KeyW: 'W', KeyE: 'E', KeyR: 'R', KeyD: 'D', KeyF: 'F' });
const INSTANT_SKILL_TYPES = new Set(['instant_blink', 'heal_haste', 'shield_buff']);

export class InputManager {
    constructor(deps) {
        this.cursor = deps.cursorController;
        this.getMatchState = deps.getMatchState;
        this.getCursorWorldPoint = deps.getCursorWorldPoint;
        this.getSkillForSlot = deps.getSkillForSlot;
        this.onExecuteSkill = deps.onExecuteSkill;
        this.onTryAutoAttack = deps.onTryAutoAttack;
        this.onAttackMove = deps.onAttackMove;
        this.onToggleSettings = deps.onToggleSettings;
        this.onUserActivity = deps.onUserActivity || null;

        this.isSpaceHeld = false;
        this.activeIndicatorSlot = null;
        this.isAttackMovePending = false;
        this.apmActions = [];
        this._bound = false;

        this._onContext = (e) => e.preventDefault();
        this._onMouseDown = (e) => this.handleMouseDown(e);
        this._onKeyDown = (e) => this.handleKeyDown(e);
        this._onKeyUp = (e) => this.handleKeyUp(e);
        this._onBlur = () => { this.isSpaceHeld = false; };
    }

    init() {
        if (typeof window === 'undefined' || this._bound) return;
        this._bound = true;
        window.addEventListener('contextmenu', this._onContext);
        window.addEventListener('mousedown', this._onMouseDown);
        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
        window.addEventListener('blur', this._onBlur);
    }

    destroy() {
        if (typeof window === 'undefined' || !this._bound) return;
        this._bound = false;
        window.removeEventListener('contextmenu', this._onContext);
        window.removeEventListener('mousedown', this._onMouseDown);
        window.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('keyup', this._onKeyUp);
        window.removeEventListener('blur', this._onBlur);
    }

    resetMatchState() {
        this.isSpaceHeld = false;
        this.activeIndicatorSlot = null;
        this.isAttackMovePending = false;
        this.apmActions.length = 0;
        this.cursor?.setState('default');
    }

    recordAPM() {
        this.apmActions.push(performance.now());
    }

    getCurrentAPM() {
        const now = performance.now();
        while (this.apmActions.length > 0 && now - this.apmActions[0] > 15000) this.apmActions.shift();
        return Math.round(this.apmActions.length * 4);
    }

    handleMouseDown(e) {
        this.onUserActivity?.();
        const state = this.getMatchState();
        if (!state.isRunning || state.isPaused || this.cursor?.isMenuOpen) return;
        if (e.target?.closest?.('.hud-interactive')) return;

        const worldPt = this.getCursorWorldPoint();
        if (e.button === 2) {
            this.recordAPM();
            if (this.activeIndicatorSlot) {
                this.activeIndicatorSlot = null;
                this.cursor?.setState('default');
                return;
            }
            this.isAttackMovePending = false;
            const hovered = CollisionSystem.findHoveredUnit(worldPt.x, worldPt.y, state.enemies, state.minions);
            if (hovered && state.modeConfig?.allowPlayerOffensiveSkills) {
                this.onTryAutoAttack(hovered);
            } else if (state.player) {
                if (state.modeConfig?.lockMovement) {
                    eventBus.emit('floatingText', { x: state.player.x, y: state.player.y - 52, text: 'FLASH-ONLY: CHỈ DÙNG TỐC BIẾN!', color: '#ffe64d', isBig: false });
                    return;
                }
                state.telemetry?.onPlayerEvasionInput();
                state.player.setMoveTarget(worldPt.x, worldPt.y);
                eventBus.emit('vfx:clickIndicator', { x: worldPt.x, y: worldPt.y, isAttackMove: false });
                eventBus.emit('audio:play', { type: 'moveClick' });
            }
        } else if (e.button === 0) {
            if (this.activeIndicatorSlot) {
                this.recordAPM();
                const slot = this.activeIndicatorSlot;
                this.activeIndicatorSlot = null;
                this.cursor?.setState('default');
                this.onExecuteSkill(slot, worldPt.x, worldPt.y);
            } else if (this.isAttackMovePending) {
                this.recordAPM();
                this.isAttackMovePending = false;
                this.cursor?.setState('default');
                this.onAttackMove(worldPt.x, worldPt.y);
            }
        }
    }

    handleKeyDown(e) {
        this.onUserActivity?.();
        const code = e.code;
        if (code === 'Space') {
            e.preventDefault();
            if (typeof document !== 'undefined') document.activeElement?.blur?.();
            this.isSpaceHeld = true;
            return;
        }
        if (e.repeat) return;
        if (code === 'Escape') { this.onToggleSettings(); return; }

        const state = this.getMatchState();
        if (!state.isRunning || state.isPaused || this.cursor?.isMenuOpen || !state.player) return;

        const worldPt = this.getCursorWorldPoint();
        const settings = settingsStore.get();
        if (code === 'KeyS') { this.recordAPM(); state.player.clearBufferedCommand?.(); state.player.stopMovement(); return; }
        if (code === 'KeyA') {
            this.recordAPM();
            if (settings.castMode === 'quick') this.onAttackMove(worldPt.x, worldPt.y);
            else { this.isAttackMovePending = true; this.cursor?.setState('attack_move'); }
            return;
        }
        if (code === 'KeyY') {
            const locked = !settings.cameraLocked;
            settingsStore.update({ cameraLocked: locked });
            eventBus.emit('floatingText', {
                x: state.player.x, y: state.player.y - 50,
                text: locked ? 'KHÓA CAMERA (Y)' : 'CAMERA TỰ DO (Y)', color: '#f1c40f', isBig: false
            });
            return;
        }
        if (code === 'KeyC') { settingsStore.update({ showHitbox: !settings.showHitbox }); return; }

        const slot = SLOT_KEYS[code];
        if (slot) {
            this.recordAPM();
            this.triggerSkillKeyDown(slot, worldPt, true);
        }
    }

    handleKeyUp(e) {
        if (e.code === 'Space') { this.isSpaceHeld = false; return; }
        const state = this.getMatchState();
        if (!state.isRunning || state.isPaused) return;
        const slot = SLOT_KEYS[e.code];
        const settings = settingsStore.get();
        const isQuickSlot = settings.slotQuickCast?.[slot] !== false;
        if (slot && isQuickSlot && settings.castMode === 'quick_indicator' && this.activeIndicatorSlot === slot) {
            const worldPt = this.getCursorWorldPoint();
            this.activeIndicatorSlot = null;
            this.cursor?.setState('default');
            this.onExecuteSkill(slot, worldPt.x, worldPt.y);
        }
    }

    triggerSkillKeyDown(slot, worldPt, respectIndicatorMode = true) {
        const state = this.getMatchState();
        const skill = this.getSkillForSlot(slot);
        if (!state.player || !skill) return;
        if (!state.modeConfig?.allowPlayerOffensiveSkills && (slot === 'Q' || slot === 'W' || slot === 'R')) {
            eventBus.emit('floatingText', {
                x: state.player.x, y: state.player.y - 50,
                text: state.modeConfig?.lockMovement ? 'FLASH-ONLY: CHỈ DÙNG D/F!' : 'CHẾ ĐỘ NÉ CHIÊU: CHỈ DÙNG E & D/F!', color: '#ff9f1c', isBig: false
            });
            return;
        }
        if (state.modeConfig?.lockMovement && slot === 'E') {
            eventBus.emit('floatingText', { x: state.player.x, y: state.player.y - 50, text: 'FLASH-ONLY: CHỈ DÙNG TỐC BIẾN (D/F)!', color: '#ffe64d', isBig: false });
            return;
        }
        if (slot === 'D' || slot === 'F' || slot === 'E' || slot === 'R') state.telemetry?.onPlayerEvasionInput();
        if (state.combatSystem?.hasRecastableSkill(slot)) {
            this.onExecuteSkill(slot, worldPt.x, worldPt.y);
            return;
        }
        const canBuffer = state.player.castLockTimer > 0 && state.player.cooldowns[slot] <= 0.20;
        if (state.player.cooldowns[slot] > 0 && !canBuffer) return;

        const settings = settingsStore.get();
        if (this.activeIndicatorSlot && this.activeIndicatorSlot !== slot && settings.castOnAnotherPress) {
            const prevSlot = this.activeIndicatorSlot;
            this.activeIndicatorSlot = null;
            this.cursor?.setState('default');
            this.onExecuteSkill(prevSlot, worldPt.x, worldPt.y);
        }

        const isQuickSlot = settings.slotQuickCast?.[slot] !== false;
        if (!respectIndicatorMode || INSTANT_SKILL_TYPES.has(skill.type) || (isQuickSlot && settings.castMode === 'quick')) {
            this.onExecuteSkill(slot, worldPt.x, worldPt.y);
        } else {
            this.activeIndicatorSlot = slot;
            this.cursor?.setState('cast');
        }
    }
}
