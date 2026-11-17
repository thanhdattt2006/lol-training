/**
 * Controls Start Lobby (mode, champion, D/F summoners, difficulty, cursor style)
 * and Gameover summary modal, delegating settings controls to SettingsModalController.
 */
import { getRankByScore } from '../config/ranks.js';
import { settingsStore } from '../config/settingsStore.js';
import { getChampionConfig } from '../data/champions.data.js';
import { getSkillConfig } from '../data/skills.data.js';
import { DraftSummonerPicker } from './DraftSummonerPicker.js';
import { SettingsModalController } from './SettingsModalController.js';

export class LobbyController {
    constructor({
        cursorController = null,
        onStartMatch = null,
        onBackToMenu = null,
        onPauseChange = null,
        onChampionChange = null,
        isMatchRunning = () => false
    } = {}) {
        this.cursorController = cursorController;
        this.onStartMatch = onStartMatch;
        this.onBackToMenu = onBackToMenu;
        this.onChampionChange = onChampionChange;
        this.isMatchRunning = isMatchRunning;

        this.settingsModal = new SettingsModalController({
            cursorController,
            onPauseChange,
            isMatchRunning,
            onExitToLobby: () => {
                this.showLobby();
                onBackToMenu?.();
            },
            onRestartMatch: () => onStartMatch?.(this.selectedModeId)
        });
        this.summonerPicker = new DraftSummonerPicker();
        this.selectedModeId = 'both';
        this.dom = null;
        this._unsubSettings = null;
    }

    init() {
        if (typeof document === 'undefined') return;
        this.dom = {
            startModal: document.getElementById('start-modal'),
            gameoverModal: document.getElementById('gameover-modal'),
            goRankIcon: document.getElementById('go-rank-icon'),
            goRankName: document.getElementById('go-rank-name'),
            goScore: document.getElementById('go-score'),
            goTime: document.getElementById('go-time'),
            goDodges: document.getElementById('go-dodges'),
            goKills: document.getElementById('go-kills'),
            goAccuracy: document.getElementById('go-accuracy'),
            goApm: document.getElementById('go-apm')
        };

        this.settingsModal.init();
        this.summonerPicker.init();
        this.bindEvents();
        this._unsubSettings = settingsStore.subscribe((s) => this.syncSettingsToUI(s));
        this.syncSettingsToUI(settingsStore.get());
    }

    destroy() {
        this.summonerPicker.destroy();
        if (this._unsubSettings) {
            this._unsubSettings();
            this._unsubSettings = null;
        }
    }

    bindEvents() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest?.('button');
            if (btn?.blur) btn.blur();
        });

        document.querySelectorAll('.mode-card').forEach((card) => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.mode-card').forEach((c) => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedModeId = card.dataset.mode || 'both';
            });
        });

        document.querySelectorAll('.champ-select-card').forEach((card) => {
            card.addEventListener('click', () => {
                const championId = card.dataset.champ;
                settingsStore.update({ championId });
                if (!this.isMatchRunning()) this.onChampionChange?.(championId);
            });
        });

        document.querySelectorAll('.diff-choice-btn').forEach((btn) => {
            btn.addEventListener('click', () => settingsStore.update({ difficulty: btn.dataset.diff }));
        });
        document.querySelectorAll('.cursor-choice-card').forEach((card) => {
            card.addEventListener('click', () => settingsStore.update({ cursorStyle: card.dataset.cursor }));
        });

        document.getElementById('btn-start-game')?.addEventListener('click', () => {
            const activeCard = document.querySelector('.mode-card.selected');
            this.selectedModeId = activeCard?.dataset.mode || this.selectedModeId;
            this.onStartMatch?.(this.selectedModeId);
        });
        document.getElementById('btn-retry-game')?.addEventListener('click', () => this.onStartMatch?.(this.selectedModeId));

        const backToLobby = () => {
            this.showLobby();
            this.onBackToMenu?.();
        };
        document.getElementById('btn-back-menu-top')?.addEventListener('click', backToLobby);
        document.getElementById('btn-gameover-menu')?.addEventListener('click', backToLobby);
    }

    syncDraftPlayerPreview(s) {
        const champ = getChampionConfig(s.championId);
        if (!champ) return;
        const avatarEl = document.getElementById('draft-player-avatar');
        const nameEl = document.getElementById('draft-player-name');
        const titleEl = document.getElementById('draft-player-title');
        const skillListEl = document.getElementById('draft-skill-list');

        if (avatarEl) avatarEl.src = champ.spriteConfig?.url || champ.portraitUrl;
        if (nameEl) nameEl.textContent = champ.name;
        if (titleEl) titleEl.textContent = `■■■■■ 5 HP • ${champ.title}`;
        if (skillListEl) {
            skillListEl.innerHTML = ['Q', 'W', 'E', 'R'].map((slot) => {
                const sk = getSkillConfig(champ.skills?.[slot]);
                if (!sk) return '';
                return `<div class="draft-skill-item"><img src="${sk.iconUrl}" alt="${slot}" /><span><b>${slot}</b> ${sk.name}</span><span class="draft-skill-badge">${sk.dmgBadge}</span></div>`;
            }).join('');
        }
    }

    syncSettingsToUI(s = settingsStore.get()) {
        const toggleGroup = (sel, key, attr) => {
            document.querySelectorAll(sel).forEach((el) => el.classList.toggle('active', el.dataset[attr] === s[key]));
        };
        toggleGroup('.cursor-choice-card', 'cursorStyle', 'cursor');
        toggleGroup('.champ-select-card', 'championId', 'champ');
        toggleGroup('.diff-choice-btn', 'difficulty', 'diff');
        this.syncDraftPlayerPreview(s);
        this.summonerPicker.sync(s);
        this.settingsModal.sync(s);
    }

    toggleSettingsModal() {
        this.settingsModal.toggle();
    }

    showMatchScreen() {
        this.summonerPicker.close();
        this.dom?.startModal?.classList.add('hidden');
        this.dom?.gameoverModal?.classList.add('hidden');
        this.settingsModal.hide();
        if (this.cursorController) this.cursorController.isMenuOpen = false;
        if (settingsStore.get().rawInputSensitivity && document.body?.requestPointerLock) {
            document.body.requestPointerLock();
        }
    }

    showLobby() {
        this.settingsModal.hide();
        this.dom?.gameoverModal?.classList.add('hidden');
        this.dom?.startModal?.classList.remove('hidden');
        if (this.cursorController) this.cursorController.isMenuOpen = true;
    }

    showGameOver({ score = 0, timeSurvived = 0, dodgedCount = 0, closeDodgeCount = 0, botsKilled = 0, minionsKilled = 0, skillsHit = 0, skillsCast = 0, apm = 0 }) {
        if (!this.dom) return;
        if (this.cursorController) {
            this.cursorController.isMenuOpen = true;
            this.cursorController.setState('default');
        }
        if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();

        const rank = getRankByScore(score);
        const acc = skillsCast > 0 ? Math.round((skillsHit / skillsCast) * 100) : 100;
        if (this.dom.goRankIcon && rank.iconUrl) {
            this.dom.goRankIcon.src = rank.iconUrl;
            this.dom.goRankIcon.alt = rank.name;
            if (this.dom.goRankIcon.style) {
                this.dom.goRankIcon.style.filter = `drop-shadow(0 0 14px ${rank.color})`;
            }
        }
        if (this.dom.goRankName) {
            this.dom.goRankName.textContent = rank.name;
            this.dom.goRankName.style.color = rank.color;
        }
        if (this.dom.goScore) this.dom.goScore.textContent = score.toLocaleString();
        if (this.dom.goTime) this.dom.goTime.textContent = `${timeSurvived.toFixed(1)}s`;
        if (this.dom.goDodges) this.dom.goDodges.textContent = `${dodgedCount} (${closeDodgeCount} sát nút)`;
        if (this.dom.goKills) this.dom.goKills.textContent = `${botsKilled} Tướng • ${minionsKilled} Lính`;
        if (this.dom.goAccuracy) this.dom.goAccuracy.textContent = `${acc}%`;
        if (this.dom.goApm) this.dom.goApm.textContent = String(apm);

        this.dom.gameoverModal?.classList.remove('hidden');
    }
}
