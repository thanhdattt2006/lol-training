/**
 * Controls the 2-screen LoL Client Lobby (Mode Select -> Champion Select with Splash Art
 * & D/F free picker) and Gameover summary + Reflex Telemetry modal.
 */
import { getRankByScore } from '../config/ranks.js';
import { settingsStore } from '../config/settingsStore.js';
import { getChampionConfig } from '../data/champions.data.js';
import { getModeConfig } from '../data/modes.data.js';
import { getPerimeterCasterConfig } from '../data/perimeterCasters.data.js';
import { DraftSummonerPicker } from './DraftSummonerPicker.js';
import { SettingsModalController } from './SettingsModalController.js';

export class LobbyController {
    constructor({ cursorController = null, onStartMatch = null, onBackToMenu = null, onPauseChange = null, onChampionChange = null, isMatchRunning = () => false } = {}) {
        this.cursorController = cursorController;
        this.onStartMatch = onStartMatch;
        this.onBackToMenu = onBackToMenu;
        this.onChampionChange = onChampionChange;
        this.isMatchRunning = isMatchRunning;

        this.settingsModal = new SettingsModalController({
            cursorController, onPauseChange, isMatchRunning,
            onExitToLobby: () => { this.showLobby(); onBackToMenu?.(); },
            onRestartMatch: () => onStartMatch?.(this.selectedModeId)
        });
        this.summonerPicker = new DraftSummonerPicker();
        this.selectedModeId = 'both';
        this.activeScreen = 'mode';
        this.dom = null;
        this._unsubSettings = null;
    }

    init() {
        if (typeof document === 'undefined') return;
        const ids = {
            startModal: 'start-modal', modeScreen: 'mode-select-screen', champScreen: 'champ-select-screen',
            modeDesc: 'mode-desc-text', modeRules: 'mode-rules-list', champModeBadge: 'champ-select-mode-badge',
            champSplashBg: 'champ-select-bg', gameoverModal: 'gameover-modal', goRankIcon: 'go-rank-icon',
            goRankName: 'go-rank-name', goScore: 'go-score', goTime: 'go-time', goDodges: 'go-dodges',
            goKills: 'go-kills', goAccuracy: 'go-accuracy', goApm: 'go-apm',
            goReactionMs: 'go-reaction-ms', goDodgeBias: 'go-dodge-bias', goNemesis: 'go-nemesis'
        };
        this.dom = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, document.getElementById(id)]));

        this.settingsModal.init();
        this.summonerPicker.init();
        this.bindEvents();
        this._unsubSettings = settingsStore.subscribe((s) => this.syncSettingsToUI(s));
        this.syncModeSelection(this.selectedModeId);
        this.showModeSelect();
        this.syncSettingsToUI(settingsStore.get());
    }

    destroy() {
        this.summonerPicker.destroy();
        if (this._unsubSettings) { this._unsubSettings(); this._unsubSettings = null; }
    }

    bindEvents() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest?.('button');
            if (btn?.blur) btn.blur();
        });
        document.querySelectorAll('.mode-card').forEach((card) => {
            card.addEventListener('click', () => this.syncModeSelection(card.dataset.mode || 'both'));
            card.addEventListener('dblclick', () => { this.syncModeSelection(card.dataset.mode || 'both'); this.showChampSelect(); });
        });
        document.getElementById('btn-confirm-mode')?.addEventListener('click', () => this.showChampSelect());
        document.getElementById('btn-back-mode')?.addEventListener('click', () => this.showModeSelect());
        document.querySelectorAll('.champ-select-card').forEach((card) => {
            card.addEventListener('click', () => {
                const championId = card.dataset.champ;
                settingsStore.update({ championId });
                if (!this.isMatchRunning()) this.onChampionChange?.(championId);
            });
        });
        document.querySelectorAll('.cursor-choice-card').forEach((card) => {
            card.addEventListener('click', () => settingsStore.update({ cursorStyle: card.dataset.cursor }));
        });
        document.getElementById('btn-start-game')?.addEventListener('click', () => this.onStartMatch?.(this.selectedModeId));
        document.getElementById('btn-retry-game')?.addEventListener('click', () => this.onStartMatch?.(this.selectedModeId));
        const backToLobby = () => { this.showLobby(); this.onBackToMenu?.(); };
        document.getElementById('btn-back-menu-top')?.addEventListener('click', backToLobby);
        document.getElementById('btn-gameover-menu')?.addEventListener('click', backToLobby);
    }

    syncModeSelection(modeId) {
        const cfg = getModeConfig(modeId);
        this.selectedModeId = cfg.id;
        document.querySelectorAll('.mode-card').forEach((c) => c.classList.toggle('selected', c.dataset.mode === cfg.id));
        if (this.dom?.modeDesc) this.dom.modeDesc.textContent = cfg.description || cfg.summary;
        if (this.dom?.modeRules) {
            this.dom.modeRules.innerHTML = (cfg.rules || [])
                .map((r) => `<div class="lcu-rule-row"><span class="lcu-diamond"></span><span>${r}</span></div>`).join('');
        }
        if (this.dom?.champModeBadge) this.dom.champModeBadge.textContent = cfg.name;
    }

    showModeSelect() {
        this.activeScreen = 'mode';
        this.summonerPicker.close();
        this.dom?.modeScreen?.classList.remove('hidden');
        this.dom?.champScreen?.classList.add('hidden');
    }

    showChampSelect() {
        this.activeScreen = 'champ';
        this.dom?.modeScreen?.classList.add('hidden');
        this.dom?.champScreen?.classList.remove('hidden');
        this.syncDraftPlayerPreview(settingsStore.get());
    }

    syncDraftPlayerPreview(s) {
        const champ = getChampionConfig(s.championId);
        if (!champ) return;
        const avatarEl = document.getElementById('draft-player-avatar');
        const nameEl = document.getElementById('draft-player-name');
        const titleEl = document.getElementById('draft-player-title');
        if (avatarEl) avatarEl.src = champ.portraitUrl;
        if (nameEl) nameEl.textContent = champ.name;
        if (titleEl) titleEl.textContent = `${champ.title} • 5 HP`;
        if (this.dom?.champSplashBg && champ.splashUrl) this.dom.champSplashBg.style.backgroundImage = `url('${champ.splashUrl}')`;
    }

    syncSettingsToUI(s = settingsStore.get()) {
        const toggleGroup = (sel, key, attr) => {
            document.querySelectorAll(sel).forEach((el) => el.classList.toggle('active', el.dataset[attr] === s[key]));
        };
        toggleGroup('.cursor-choice-card', 'cursorStyle', 'cursor');
        toggleGroup('.champ-select-card', 'championId', 'champ');
        this.syncDraftPlayerPreview(s);
        this.summonerPicker.sync(s);
        this.settingsModal.sync(s);
    }

    toggleSettingsModal() { this.settingsModal.toggle(); }

    showMatchScreen() {
        this.summonerPicker.close();
        this.dom?.startModal?.classList.add('hidden');
        this.dom?.gameoverModal?.classList.add('hidden');
        this.settingsModal.hide();
        if (this.cursorController) this.cursorController.isMenuOpen = false;
        if (settingsStore.get().rawInputSensitivity && document.body?.requestPointerLock) document.body.requestPointerLock();
    }

    showLobby() {
        this.settingsModal.hide();
        this.dom?.gameoverModal?.classList.add('hidden');
        this.dom?.startModal?.classList.remove('hidden');
        this.showModeSelect();
        if (this.cursorController) this.cursorController.isMenuOpen = true;
    }

    showGameOver({ score = 0, timeSurvived = 0, dodgedCount = 0, closeDodgeCount = 0, botsKilled = 0, minionsKilled = 0, skillsHit = 0, skillsCast = 0, apm = 0, telemetry = null }) {
        if (!this.dom) return;
        if (this.cursorController) { this.cursorController.isMenuOpen = true; this.cursorController.setState('default'); }
        if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();

        const rank = getRankByScore(score);
        const acc = skillsCast > 0 ? Math.round((skillsHit / skillsCast) * 100) : 100;
        if (this.dom.goRankIcon && rank.iconUrl) {
            this.dom.goRankIcon.src = rank.iconUrl;
            this.dom.goRankIcon.alt = rank.name;
            if (this.dom.goRankIcon.style) this.dom.goRankIcon.style.filter = `drop-shadow(0 0 14px ${rank.color})`;
        }
        if (this.dom.goRankName) { this.dom.goRankName.textContent = rank.name; this.dom.goRankName.style.color = rank.color; }

        const reactionText = telemetry?.avgReactionMs > 0 ? `${telemetry.avgReactionMs} ms` : '-- ms';
        const biasText = telemetry ? `${telemetry.leftPct}% Trái / ${telemetry.rightPct}% Phải` : '50% Trái / 50% Phải';
        const nemesisName = telemetry?.hardestCasterId ? getPerimeterCasterConfig(telemetry.hardestCasterId).name : null;
        const nemesisText = nemesisName ? `${nemesisName} (${telemetry.hardestDodgePct}% né)` : 'Chưa có';

        const fields = [
            ['goScore', score.toLocaleString()], ['goTime', `${timeSurvived.toFixed(1)}s`],
            ['goDodges', `${dodgedCount} (${closeDodgeCount} sát nút)`],
            ['goKills', `${botsKilled} Tướng • ${minionsKilled} Lính`],
            ['goAccuracy', `${acc}%`], ['goApm', String(apm)],
            ['goReactionMs', reactionText], ['goDodgeBias', biasText], ['goNemesis', nemesisText]
        ];
        for (const [k, v] of fields) if (this.dom[k]) this.dom[k].textContent = v;
        this.dom.gameoverModal?.classList.remove('hidden');
    }
}
