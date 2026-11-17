/**
 * Manages the LoL Client-style D / F Summoner Spell slot buttons and Popover picker,
 * allowing both D and F to pick any of the 5 spells (including Cleanse) with auto-swap.
 */
import { settingsStore } from '../config/settingsStore.js';
import { getAllSummonerSpells, getSummonerSpellConfig } from '../data/summoners.data.js';

export class DraftSummonerPicker {
    constructor() {
        this.activeSlot = null;
        this.popover = null;
        this.grid = null;
        this.btnD = null;
        this.btnF = null;
        this._onDocClick = (e) => {
            if (!this.activeSlot || !this.popover) return;
            if (!e.target.closest?.('#summoner-popover, #btn-pick-d, #btn-pick-f')) {
                this.close();
            }
        };
    }

    init() {
        if (typeof document === 'undefined') return;
        this.popover = document.getElementById('summoner-popover');
        this.grid = document.getElementById('summoner-popover-grid');
        this.btnD = document.getElementById('btn-pick-d');
        this.btnF = document.getElementById('btn-pick-f');

        this.renderSpellChoices();
        this.btnD?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle('D');
        });
        this.btnF?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle('F');
        });
        document.getElementById('btn-swap-df')?.addEventListener('click', () => {
            const s = settingsStore.get();
            settingsStore.update({ summonerD: s.summonerF, summonerF: s.summonerD });
        });
        document.addEventListener('click', this._onDocClick);
    }

    destroy() {
        if (typeof document !== 'undefined') {
            document.removeEventListener('click', this._onDocClick);
        }
    }

    renderSpellChoices() {
        if (!this.grid) return;
        const spells = getAllSummonerSpells();
        this.grid.innerHTML = spells
            .map(
                (sp) => `
            <button type="button" class="summoner-pop-item" data-spell="${sp.id}" title="${sp.description}">
                <img src="${sp.iconUrl}" alt="${sp.name}" />
                <div class="summoner-pop-meta">
                    <span class="summoner-pop-name">${sp.name}</span>
                    <span class="summoner-pop-desc">${sp.shortDesc}</span>
                </div>
            </button>`
            )
            .join('');

        this.grid.querySelectorAll('.summoner-pop-item').forEach((btn) => {
            btn.addEventListener('click', () => this.selectSpell(btn.dataset.spell));
        });
    }

    selectSpell(chosenId) {
        if (!this.activeSlot || !chosenId) return;
        const primaryKey = this.activeSlot === 'D' ? 'summonerD' : 'summonerF';
        const otherKey = this.activeSlot === 'D' ? 'summonerF' : 'summonerD';
        const s = settingsStore.get();
        const patch = { [primaryKey]: chosenId };
        if (s[otherKey] === chosenId) patch[otherKey] = s[primaryKey];
        settingsStore.update(patch);
        this.close();
    }

    toggle(slot) {
        if (this.activeSlot === slot) {
            this.close();
            return;
        }
        this.activeSlot = slot;
        this.sync(settingsStore.get());
        this.popover?.classList.remove('hidden');
    }

    close() {
        this.activeSlot = null;
        this.popover?.classList.add('hidden');
        this.btnD?.classList.remove('open');
        this.btnF?.classList.remove('open');
    }

    sync(s = settingsStore.get()) {
        const titleEl = document.getElementById('summoner-popover-title');
        if (titleEl && this.activeSlot) {
            titleEl.textContent = `Chọn Phép Cho Phím ${this.activeSlot}`;
        }
        this.btnD?.classList.toggle('open', this.activeSlot === 'D');
        this.btnF?.classList.toggle('open', this.activeSlot === 'F');

        const pairs = [
            ['D', s.summonerD, 'img-pick-d', 'label-pick-d'],
            ['F', s.summonerF, 'img-pick-f', 'label-pick-f']
        ];
        for (const [, spellId, imgId, labelId] of pairs) {
            const cfg = getSummonerSpellConfig(spellId);
            const imgEl = document.getElementById(imgId);
            const labelEl = document.getElementById(labelId);
            if (imgEl && cfg?.iconUrl) imgEl.src = cfg.iconUrl;
            if (labelEl) labelEl.textContent = cfg?.name || '';
        }

        const activeSpellId = this.activeSlot === 'D' ? s.summonerD : s.summonerF;
        this.grid?.querySelectorAll('.summoner-pop-item').forEach((item) => {
            const id = item.dataset.spell;
            item.classList.toggle('active', id === activeSpellId);
            item.classList.toggle('in-other-slot', id === (this.activeSlot === 'D' ? s.summonerF : s.summonerD));
        });
    }
}
