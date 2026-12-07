/**
 * Main GameEngine orchestrating Canvas lifecycle, Camera2D, SceneRenderer,
 * MinimapRenderer, Audio, UI Controllers, InputManager, and MatchSession.
 */
import { soundSynthesizer } from '../audio/SoundSynthesizer.js';
import { settingsStore } from '../config/settingsStore.js';
import { MinimapRenderer } from '../rendering/MinimapRenderer.js';
import { SceneRenderer } from '../rendering/SceneRenderer.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { CursorController } from '../ui/CursorController.js';
import { FloatingTextManager } from '../ui/FloatingTextManager.js';
import { HudController } from '../ui/HudController.js';
import { LobbyController } from '../ui/LobbyController.js';
import { assetLoader } from './AssetLoader.js';
import { Camera2D } from './Camera2D.js';
import { FramePacer, applyDisplaySettings } from './DisplayManager.js';
import { eventBus } from './EventBus.js';
import { InputManager } from './InputManager.js';
import { MatchSession } from './MatchSession.js';

export class GameEngine {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.lastFrameTime = 0;
        this.fpsLastCheck = 0;
        this.fpsFrames = 0;
        this._rafId = 0;

        this.session = new MatchSession();
        this.camera = new Camera2D();
        this.framePacer = new FramePacer();
        this.sceneRenderer = new SceneRenderer();
        this.minimapRenderer = new MinimapRenderer();
        this.cursor = new CursorController();
        this.floatingTexts = new FloatingTextManager();

        this.hud = new HudController({
            onSlotClick: (slot) => {
                if (this.session.isRunning && !this.session.isPaused) {
                    this.input.triggerSkillKeyDown(slot, this.getCursorWorldPoint(), false);
                }
            }
        });
        this.lobby = new LobbyController({
            cursorController: this.cursor,
            isMatchRunning: () => this.session.isRunning,
            onStartMatch: (modeId) => this.startMatch(modeId),
            onBackToMenu: () => this.returnToLobby(),
            onPauseChange: (paused) => { this.session.isPaused = paused; },
            onChampionChange: () => { if (!this.session.isRunning) this.setupDemoBackground(); }
        });
        this.input = new InputManager({
            cursorController: this.cursor,
            getMatchState: () => this.session,
            getCursorWorldPoint: () => this.getCursorWorldPoint(),
            getSkillForSlot: (slot) => this.session.getSkillForSlot(slot),
            onExecuteSkill: (slot, tx, ty) => this.session.executeSkill(slot, tx, ty),
            onTryAutoAttack: (unit) => this.session.combatSystem.tryAutoAttack({ player: this.session.player, targetUnit: unit }),
            onAttackMove: (tx, ty) => this.session.combatSystem.performAttackMove({
                player: this.session.player,
                targetX: tx,
                targetY: ty,
                enemies: this.session.enemies,
                minions: this.session.minions,
                prioritizeCursor: settingsStore.get().attackMoveOnCursor !== false
            }),
            onToggleSettings: () => this.lobby.toggleSettingsModal(),
            onUserActivity: () => soundSynthesizer.init()
        });
    }

    init() {
        this.initCanvas();
        assetLoader.preloadGameAssets();
        this.cursor.init(settingsStore.get());
        this.sceneRenderer.init();
        this.minimapRenderer.init();
        this.floatingTexts.init();
        this.hud.init();
        this.lobby.init();
        this.input.init();

        const initial = settingsStore.get();
        this.camera.setZoom(initial.cameraZoom);
        applyDisplaySettings(initial);
        settingsStore.subscribe((s) => {
            this.camera.setZoom(s.cameraZoom);
            applyDisplaySettings(s);
        });
        eventBus.on('player:gameover', () => this.endMatch());

        this.setupDemoBackground();
        this.lastFrameTime = performance.now();
        this.fpsLastCheck = this.lastFrameTime;
        this.framePacer.reset(this.lastFrameTime);
        this._rafId = requestAnimationFrame((t) => this.loop(t));
    }

    initCanvas() {
        if (typeof document === 'undefined') return;
        const container = document.getElementById('canvas-container');
        if (!container) return;
        container.innerHTML = '';
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'game-canvas';
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.camera.setViewport(this.canvas.width, this.canvas.height);

        window.addEventListener('resize', () => {
            if (!this.canvas) return;
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            this.camera.setViewport(this.canvas.width, this.canvas.height);
        });
    }

    getCursorWorldPoint() {
        return this.camera.screenToWorld(this.cursor.x, this.cursor.y);
    }

    setupDemoBackground() {
        this.session.setupDemo();
        this.camera.reset(0, 0);
    }

    startMatch(modeId) {
        if (typeof document !== 'undefined') document.activeElement?.blur?.();
        soundSynthesizer.init();
        this.sceneRenderer.mapRenderer.clear();
        this.floatingTexts.clear();
        this.input.resetMatchState();
        this.lobby.showMatchScreen();
        this.session.start(modeId);
        this.hud.updateAbilityBar();
        this.hud.update(this.session.player, this.session.stats, this.session.modeConfig, this.session.combatSystem);
    }

    returnToLobby() {
        this.input.resetMatchState();
        this.session.stopToLobby();
        this.camera.reset(0, 0);
    }

    endMatch() {
        this.session.isRunning = false;
        this.session.isPaused = true;
        this.input.isSpaceHeld = false;
        this.lobby.showGameOver({
            ...this.session.stats,
            apm: this.input.getCurrentAPM(),
            telemetry: this.session.telemetry.getSummary()
        });
    }

    loop(now) {
        this._rafId = requestAnimationFrame((t) => this.loop(t));
        const s = settingsStore.get();
        const dt = this.framePacer.consume(now, s.fpsCap);
        if (dt === null) return;
        this.lastFrameTime = now;

        this.fpsFrames++;
        if (now - this.fpsLastCheck >= 500) {
            this.hud.setFpsText(Math.round((this.fpsFrames * 1000) / (now - this.fpsLastCheck)));
            this.fpsFrames = 0;
            this.fpsLastCheck = now;
        }

        this.session.step(dt, s);
        if (this.session.isRunning && !this.session.isPaused && !this.input.activeIndicatorSlot && !this.input.isAttackMovePending) {
            const pt = this.getCursorWorldPoint();
            this.cursor.setState(CollisionSystem.findHoveredUnit(pt.x, pt.y, this.session.enemies, this.session.minions) ? 'enemy' : 'default');
        }

        this.sceneRenderer.mapRenderer.update(dt);
        this.camera.update(dt, {
            targetX: this.session.player?.x || 0, targetY: this.session.player?.y || 0,
            cursorX: this.cursor.x, cursorY: this.cursor.y,
            isLocked: s.cameraLocked, isSpaceHeld: this.input.isSpaceHeld,
            isRunning: this.session.isRunning, isPaused: this.session.isPaused, panSpeed: s.cameraPanSpeed
        });

        if (this.ctx && this.canvas) {
            this.sceneRenderer.render(this.ctx, this.canvas, this.camera, {
                elapsedTime: now / 1000, player: this.session.player, enemies: this.session.enemies,
                minions: this.session.minions, perimeterCasters: this.session.perimeterCasters,
                combatSystem: this.session.combatSystem,
                activeIndicatorSkill: this.input.activeIndicatorSlot ? this.session.getSkillForSlot(this.input.activeIndicatorSlot) : null,
                cursorWorld: this.getCursorWorldPoint(), showHitbox: s.showHitbox,
                showAttackRange: s.showAttackRange || this.input.isAttackMovePending,
                isSpaceHighlighted: this.input.isSpaceHeld,
                colorblindMode: Boolean(s.colorblindMode)
            });
        }

        if (this.session.isRunning) {
            this.floatingTexts.update(dt, this.camera);
            this.hud.update(this.session.player, this.session.stats, this.session.modeConfig, this.session.combatSystem);
            this.minimapRenderer.render({
                player: this.session.player, enemies: this.session.enemies,
                minions: this.session.minions, perimeterCasters: this.session.perimeterCasters
            });
        }
    }
}
