/**
 * Manages the in-game top & bottom HUD with one-time DOM caching,
 * strict dirty-checking (zero redundant writes), and event-driven FX triggers.
 */
import { getRankByScore } from '../config/ranks.js';
import { settingsStore } from '../config/settingsStore.js';
import { eventBus } from '../core/EventBus.js';
import { getChampionConfig } from '../data/champions.data.js';
import { getSkillConfig } from '../data/skills.data.js';
import { getSummonerSpellConfig } from '../data/summoners.data.js';

const ABILITY_SLOTS = Object.freeze(['Q', 'W', 'E', 'R', 'D', 'F']);

export class HudController {
    constructor({ onSlotClick = null } = {}) {
        this.onSlotClick = onSlotClick;
        this.dom = null;
        this.slotDom = new Map();
        this._cache = {};
        this._slotCache = {};
        this._unsubs = [];
    }

    init() {
        if (typeof document === 'undefined') return;
        this.cacheDom();
        for (const [slot, refs] of this.slotDom.entries()) {
            refs.root.addEventListener('click', () => this.onSlotClick?.(slot));
        }
        this._unsubs.push(
            settingsStore.subscribe(() => this.updateAbilityBar()),
            eventBus.on('player:damaged', () => this._retriggerClass(this.dom?.vignette, 'active')),
            eventBus.on('skill:executed', (p) => this._retriggerClass(this.slotDom.get(p?.slot)?.root, 'cast-pulse'))
        );
        this.updateAbilityBar();
    }

    destroy() {
        for (const unsub of this._unsubs) unsub();
        this._unsubs.length = 0;
    }

    cacheDom() {
        this.dom = {
            hpPips: document.getElementById('hud-hp-pips'),
            hpText: document.getElementById('hud-hp-text'),
            mpFill: document.getElementById('hud-mp-fill'),
            champLvl: document.getElementById('hud-champ-lvl'),
            champName: document.getElementById('hud-champ-name'),
            champPortrait: document.getElementById('hud-champ-portrait-img'),
            passiveImg: document.getElementById('hud-passive-img'),
            passiveStacks: document.getElementById('hud-passive-stacks'),
            topRank: document.getElementById('top-rank-name'),
            topRankIcon: document.getElementById('top-rank-icon'),
            topScore: document.getElementById('top-score'),
            topDodges: document.getElementById('top-dodges'),
            topCs: document.getElementById('top-cs'),
            topAcc: document.getElementById('top-accuracy'),
            topIntensity: document.getElementById('top-intensity'),
            fps: document.getElementById('hud-fps'),
            vignette: document.getElementById('damage-vignette')
        };

        this.slotDom.clear();
        for (const slot of ABILITY_SLOTS) {
            const root = document.querySelector(`.ability-slot[data-slot="${slot}"]`);
            if (!root) continue;
            this.slotDom.set(slot, {
                root,
                img: root.querySelector('.ability-riot-img'),
                dmgTag: root.querySelector('.ability-dmg-tag'),
                overlay: root.querySelector('.cd-overlay'),
                timer: root.querySelector('.cd-timer')
            });
            this._slotCache[slot] = { height: '', text: '', onCd: false, locked: false, recast: false };
        }
    }

    _retriggerClass(el, className) {
        if (!el) return;
        el.classList.remove(className);
        void el.offsetWidth;
        el.classList.add(className);
    }

    setFpsText(fps) {
        this._setText('fps', this.dom?.fps, `${fps} FPS`);
    }

    updateAbilityBar() {
        if (!this.dom) return;
        const s = settingsStore.get();
        const champCfg = getChampionConfig(s.championId);
        if (!champCfg) return;

        if (this.dom.champName) this.dom.champName.textContent = champCfg.name;
        if (this.dom.champPortrait) this.dom.champPortrait.src = champCfg.portraitUrl;
        if (this.dom.passiveImg) {
            this.dom.passiveImg.src = champCfg.passiveIconUrl;
            if (this.dom.passiveImg.parentElement) {
                this.dom.passiveImg.parentElement.title = `${champCfg.passiveName}: ${champCfg.passiveDesc}`;
            }
        }

        for (const slot of ABILITY_SLOTS) {
            const refs = this.slotDom.get(slot);
            const skill = this.resolveSkillConfig(champCfg, slot, s);
            if (!refs || !skill) continue;
            if (refs.img && skill.iconUrl) refs.img.src = skill.iconUrl;
            if (refs.dmgTag) refs.dmgTag.textContent = skill.dmgBadge || '';
            refs.root.title = `${skill.name} [${slot}] — ${skill.description}`;
        }
    }

    resolveSkillConfig(champCfg, slot, settings) {
        if (slot === 'D') return getSummonerSpellConfig(settings.summonerD);
        if (slot === 'F') return getSummonerSpellConfig(settings.summonerF);
        return getSkillConfig(champCfg.skills?.[slot]);
    }

    update(player, stats, modeConfig, combatSystem = null) {
        if (!player || !this.dom) return;

        const hpKey = `${player.hp}:${player.maxHp}:${player.shield}`;
        if (this.dom.hpPips && this._cache.hpKey !== hpKey) {
            this._cache.hpKey = hpKey;
            const total = player.maxHp + player.shield;
            let html = '';
            for (let i = 0; i < total; i++) {
                const cls = i < player.hp ? 'filled' : i < player.hp + player.shield ? 'shield' : 'empty';
                html += `<span class="hud-pip ${cls}"></span>`;
            }
            this.dom.hpPips.innerHTML = html;
        }

        const hpText = `${player.hp} / ${player.maxHp} HP${player.shield > 0 ? ` (+${player.shield} Giáp)` : ''}`;
        this._setText('hpText', this.dom.hpText, hpText);

        const mpPct = `${Math.max(0, (player.mp / player.maxMp) * 100).toFixed(2)}%`;
        if (this.dom.mpFill && this._cache.mpPct !== mpPct) {
            this._cache.mpPct = mpPct;
            this.dom.mpFill.style.width = mpPct;
        }

        const stackVal = player.config?.id === 'ezreal' ? (player.passiveStacks || 0) : 0;
        if (this.dom.passiveStacks && this._cache.passiveStacks !== stackVal) {
            this._cache.passiveStacks = stackVal;
            this.dom.passiveStacks.textContent = stackVal > 0 ? String(stackVal) : '';
            this.dom.passiveStacks.classList.toggle('visible', stackVal > 0);
        }

        this._setText('lvl', this.dom.champLvl, String(player.level));
        this.updateAbilityCooldowns(player, modeConfig, combatSystem);

        const rank = getRankByScore(stats.score);
        if (this._cache.rankId !== rank.id) {
            this._cache.rankId = rank.id;
            if (this.dom.topRank) { this.dom.topRank.textContent = rank.name; this.dom.topRank.style.color = rank.color; }
            if (this.dom.topRankIcon && rank.iconUrl) { this.dom.topRankIcon.src = rank.iconUrl; this.dom.topRankIcon.alt = rank.name; }
        }

        this._setText('score', this.dom.topScore, stats.score.toLocaleString());
        this._setText('dodges', this.dom.topDodges, String(stats.dodgedCount));
        this._setText('cs', this.dom.topCs, `${stats.botsKilled} Tướng • ${stats.minionsKilled} Lính`);

        const acc = stats.skillsCast > 0 ? Math.round((stats.skillsHit / stats.skillsCast) * 100) : 100;
        this._setText('acc', this.dom.topAcc, `${acc}%`);
        const castCount = modeConfig?.spawnEnemyHazards ? (stats.enemySkillsCast || 0) : (stats.skillsCast || 0);
        this._setText('intensity', this.dom.topIntensity, `Cấp ${stats.intensityTier || 1} • ${castCount} Chiêu`);
    }

    updateAbilityCooldowns(player, modeConfig, combatSystem = null) {
        const allowOffense = !modeConfig || modeConfig.allowPlayerOffensiveSkills;
        const s = settingsStore.get();
        for (const slot of ABILITY_SLOTS) {
            const refs = this.slotDom.get(slot);
            if (!refs) continue;
            const cache = this._slotCache[slot];
            const cd = player.cooldowns[slot] || 0;
            const maxCd = player.maxCooldowns[slot] || 1;
            const isLocked = !allowOffense && (slot === 'Q' || slot === 'W' || slot === 'R');
            const isCleanseSlot = (slot === 'D' && s.summonerD === 'summoner_cleanse') || (slot === 'F' && s.summonerF === 'summoner_cleanse');
            const cleanseAlert = isCleanseSlot && (player.rootTimer > 0 || Boolean(player.activeTether)) && cd <= 0;
            const isRecast = Boolean(combatSystem?.hasRecastableSkill(slot));

            if (cache.locked !== isLocked) { cache.locked = isLocked; refs.root.classList.toggle('disabled-mode', isLocked); }
            if (cache.cleanseAlert !== cleanseAlert) { cache.cleanseAlert = cleanseAlert; refs.root.classList.toggle('cleanse-ready', cleanseAlert); }
            if (cache.recast !== isRecast) { cache.recast = isRecast; refs.root.classList.toggle('recast-ready', isRecast); }

            const onCd = cd > 0 && !isRecast;
            const heightStr = onCd ? `${((cd / maxCd) * 100).toFixed(1)}%` : '0%';
            const textStr = onCd ? (cd >= 1.0 ? String(Math.ceil(cd)) : cd.toFixed(1)) : '';

            if (cache.onCd !== onCd) { cache.onCd = onCd; refs.root.classList.toggle('on-cooldown', onCd); }
            if (refs.overlay && cache.height !== heightStr) { cache.height = heightStr; refs.overlay.style.height = heightStr; }
            if (refs.timer && cache.text !== textStr) { cache.text = textStr; refs.timer.textContent = textStr; }
        }
    }

    _setText(key, el, value) {
        if (el && this._cache[key] !== value) {
            this._cache[key] = value;
            el.textContent = value;
        }
    }
}
