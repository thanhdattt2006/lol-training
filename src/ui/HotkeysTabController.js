/**
 * Manages the HOTKEYS tab inside the Hextech Options modal:
 * full-card clickable Quick Cast toggles (Q W E R D F), Quick Cast All /
 * Normal Cast All, Quick Cast With Indicator checkboxes, and live skill icon syncing.
 */
import { settingsStore } from '../config/settingsStore.js';
import { getChampionConfig } from '../data/champions.data.js';
import { getSkillConfig } from '../data/skills.data.js';
import { getSummonerSpellConfig } from '../data/summoners.data.js';

const SLOTS = Object.freeze(['Q', 'W', 'E', 'R', 'D', 'F']);

export class HotkeysTabController {
    constructor() {
        this.slotNodes = new Map();
        this.chkIndicator = null;
        this.chkCastAnother = null;
    }

    init() {
        if (typeof document === 'undefined') return;
        this.slotNodes.clear();

        for (const slot of SLOTS) {
            const card = document.querySelector(`.lol-keycap-card[data-slot="${slot}"]`);
            if (!card) continue;
            const toggleBar = card.querySelector('.lol-qc-toggle');
            const iconEl = card.querySelector('.lol-keycap-icon');
            this.slotNodes.set(slot, { card, toggleBar, iconEl });

            card.addEventListener('click', () => {
                const current = settingsStore.get().slotQuickCast?.[slot] !== false;
                settingsStore.update({ slotQuickCast: { [slot]: !current } });
            });
        }

        document.getElementById('btn-quick-cast-all')?.addEventListener('click', () => {
            this.setAllSlots(true);
        });
        document.getElementById('btn-normal-cast-all')?.addEventListener('click', () => {
            this.setAllSlots(false);
        });

        this.chkIndicator = document.getElementById('chk-qc-indicator');
        this.chkCastAnother = document.getElementById('chk-cast-another');

        this.chkIndicator?.addEventListener('change', (e) => {
            settingsStore.update({ castMode: e.target.checked ? 'quick_indicator' : 'quick' });
        });
        this.chkCastAnother?.addEventListener('change', (e) => {
            settingsStore.update({ castOnAnotherPress: e.target.checked });
        });
    }

    setAllSlots(enabled) {
        const next = {};
        for (const slot of SLOTS) next[slot] = enabled;
        settingsStore.update({ slotQuickCast: next });
    }

    sync(s = settingsStore.get()) {
        const champCfg = getChampionConfig(s.championId);
        for (const slot of SLOTS) {
            const refs = this.slotNodes.get(slot);
            if (!refs) continue;
            const isQuick = s.slotQuickCast?.[slot] !== false;
            refs.card.classList.toggle('is-quick', isQuick);
            refs.toggleBar?.classList.toggle('active', isQuick);
            if (refs.toggleBar) {
                refs.toggleBar.textContent = isQuick ? '↷ Nhanh' : 'Thường';
            }
            refs.card.title = isQuick
                ? `${slot}: Dùng Chiêu Nhanh (bấm thẻ để đổi Thường)`
                : `${slot}: Dùng Chiêu Thường — hiện tầm, Click trái (bấm thẻ để đổi Nhanh)`;

            const skill = slot === 'D'
                ? getSummonerSpellConfig(s.summonerD)
                : slot === 'F'
                    ? getSummonerSpellConfig(s.summonerF)
                    : getSkillConfig(champCfg?.skills?.[slot]);
            if (refs.iconEl && skill?.iconUrl) {
                refs.iconEl.src = skill.iconUrl;
            }
        }

        if (this.chkIndicator) {
            this.chkIndicator.checked = s.castMode === 'quick_indicator';
        }
        if (this.chkCastAnother) {
            this.chkCastAnother.checked = Boolean(s.castOnAnotherPress);
        }
    }
}
