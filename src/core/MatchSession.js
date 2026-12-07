/**
 * Holds active match / background-demo world state and coordinates
 * WaveSystem, AISystem, and CombatSystem updates per frame.
 */
import { getDifficultyState } from '../config/difficultyCurve.js';
import { settingsStore } from '../config/settingsStore.js';
import { getChampionConfig } from '../data/champions.data.js';
import { getModeConfig } from '../data/modes.data.js';
import { getSkillConfig } from '../data/skills.data.js';
import { getSummonerSpellConfig } from '../data/summoners.data.js';
import { Champion } from '../entities/Champion.js';
import { AISystem } from '../systems/AISystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { TelemetryTracker } from '../systems/TelemetryTracker.js';
import { WaveSystem } from '../systems/WaveSystem.js';
import { eventBus } from './EventBus.js';

function createEmptyStats() {
    return {
        score: 0, timeSurvived: 0, intensityTier: 1, enemySkillsCast: 0,
        dodgedCount: 0, closeDodgeCount: 0, dodgeStreak: 0, maxDodgeStreak: 0,
        hitsTaken: 0, skillsCast: 0, skillsHit: 0, botsKilled: 0, minionsKilled: 0
    };
}

export class MatchSession {
    constructor() {
        this.isRunning = false;
        this.isPaused = true;
        this.modeId = 'both';
        this.modeConfig = getModeConfig('both');

        this.player = null;
        this.enemies = [];
        this.minions = [];
        this.perimeterCasters = [];
        this.stats = createEmptyStats();

        this.waveSystem = new WaveSystem();
        this.aiSystem = new AISystem();
        this.combatSystem = new CombatSystem(this.waveSystem);
        this.telemetry = new TelemetryTracker();
    }

    getSkillForSlot(slot) {
        if (!this.player) return null;
        const s = settingsStore.get();
        if (slot === 'D') return getSummonerSpellConfig(s.summonerD);
        if (slot === 'F') return getSummonerSpellConfig(s.summonerF);
        return getSkillConfig(this.player.config.skills?.[slot]);
    }

    executeSkill(slot, targetX, targetY) {
        if (
            this.player && this.player.hp > 0 && this.player.castLockTimer > 0 &&
            slot !== 'D' && slot !== 'F' && !this.combatSystem.hasRecastableSkill(slot)
        ) {
            const allow = this.modeConfig?.allowPlayerOffensiveSkills || slot === 'E';
            const skill = this.getSkillForSlot(slot);
            if (allow && skill && this.player.cooldowns[slot] <= 0.20) {
                this.player.setBufferedCommand({ slot, targetX, targetY, ttl: 0.20 });
                return true;
            }
            return false;
        }
        return this.combatSystem.executeSkillSlot({
            player: this.player,
            slot,
            skill: this.getSkillForSlot(slot),
            targetX,
            targetY,
            enemies: this.enemies,
            minions: this.minions,
            stats: this.stats,
            modeConfig: this.modeConfig
        });
    }

    setupDemo() {
        const champCfg = getChampionConfig(settingsStore.get().championId);
        this.player = new Champion(champCfg, { isPlayer: true });
        this.player.x = -95;
        this.player.y = 105;
        this.player.targetX = -95;
        this.player.targetY = 105;
        this.player.facingAngle = -Math.PI * 0.22;
        this.enemies = [this.waveSystem.createEnemyBot(185, -135, 'yasuo')];
        this.minions = this.waveSystem.createSingleMinion(this.player.x, this.player.y);
        this.perimeterCasters = this.waveSystem.createPerimeterCasters();
    }

    start(modeId) {
        this.modeId = modeId || this.modeId || 'both';
        this.modeConfig = getModeConfig(this.modeId);
        this.isRunning = true;
        this.isPaused = false;
        this.stats = createEmptyStats();

        this.combatSystem.clear();
        this.waveSystem.reset();
        this.aiSystem.reset();
        this.telemetry.reset();

        const champCfg = getChampionConfig(settingsStore.get().championId);
        this.player = new Champion(champCfg, { isPlayer: true });
        this.player.x = -150;
        this.player.y = 145;
        this.player.targetX = -150;
        this.player.targetY = 145;
        this.player.facingAngle = -Math.PI * 0.22;

        this.enemies = this.modeConfig.spawnTargetBots ? [this.waveSystem.createEnemyBot(210, -145, 'yasuo')] : [];
        this.minions = this.modeConfig.spawnMinions ? this.waveSystem.createSingleMinion(this.player.x, this.player.y) : [];
        this.perimeterCasters = this.modeConfig.spawnEnemyHazards ? this.waveSystem.createPerimeterCasters() : [];

        eventBus.emit('floatingText', {
            x: this.player.x,
            y: this.player.y - 60,
            text: `BẮT ĐẦU: ${this.modeConfig.name.toUpperCase()}`,
            color: '#00f2ff',
            isBig: true
        });
    }

    stopToLobby() {
        this.isRunning = false;
        this.isPaused = true;
        this.combatSystem.clear();
        this.setupDemo();
    }

    step(dt, s) {
        if (this.isRunning && !this.isPaused && this.player) {
            this.stats.timeSurvived += dt;
            const diffState = getDifficultyState({
                enemySkillsCast: this.stats.enemySkillsCast,
                playerSkillsCast: this.stats.skillsCast,
                usePlayerCasts: !this.modeConfig?.spawnEnemyHazards
            });
            this.stats.intensityTier = diffState.tier;
            this.player.level = Math.min(18, 1 + Math.floor(this.stats.score / 500));
            this.player.update(dt, { shouldTickCooldowns: true });
            if (this.player.castLockTimer <= 0 && this.player.bufferedCommand) {
                const cmd = this.player.consumeBufferedCommand();
                this.executeSkill(cmd.slot, cmd.targetX, cmd.targetY);
            }

            for (const bot of this.enemies) {
                if (bot.hp <= 0) continue;
                this.aiSystem.updateLaneTargetBot(bot, dt, this.combatSystem.projectiles, diffState);
                bot.update(dt);
            }
            this.aiSystem.updatePerimeterCasters(this.perimeterCasters, dt);
            this.waveSystem.update(dt, {
                timeSurvived: this.stats.timeSurvived,
                modeConfig: this.modeConfig,
                minions: this.minions,
                player: this.player
            });
            this.aiSystem.updateHazardSpawner(dt, {
                modeConfig: this.modeConfig,
                casters: this.perimeterCasters,
                player: this.player,
                diffState,
                stats: this.stats,
                telemetry: this.telemetry,
                combatSystem: this.combatSystem
            });
            this.combatSystem.update(dt, {
                player: this.player,
                enemies: this.enemies,
                minions: this.minions,
                stats: this.stats,
                telemetry: this.telemetry,
                highGraphics: s.highGraphics
            });
        } else if (this.player) {
            this.player.update(dt);
            for (const bot of this.enemies) bot.update(dt);
            for (const m of this.minions) m.update(dt);
            this.aiSystem.updatePerimeterCasters(this.perimeterCasters, dt);
        }
    }
}
