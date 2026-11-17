/**
 * Zero-latency Web Audio API procedural Hextech SFX synthesizer.
 * Listens cleanly to EventBus `'audio:play'` events and settingsStore `sfxVolume`.
 */
import { settingsStore } from '../config/settingsStore.js';
import { eventBus } from '../core/EventBus.js';

const SKILL_PROFILES = Object.freeze({
    Q: { type1: 'sawtooth', f1: [420, 980, 310], type2: 'sine', f2: [840, 1420], gain: 0.22, dur: 0.19 },
    W: { type1: 'sine', f1: [620, 1240], type2: 'triangle', f2: [930, 1600], gain: 0.20, dur: 0.21 },
    E: { type1: 'sine', f1: [350, 1450], type2: 'triangle', f2: [700, 1950], gain: 0.24, dur: 0.16 },
    R: { type1: 'sawtooth', f1: [220, 880], type2: 'sine', f2: [440, 1760], gain: 0.32, dur: 0.42 }
});

export class SoundSynthesizer {
    constructor() {
        this.ctx = null;
        const s = settingsStore.get();
        this.volume = s.sfxVolume ?? 0.65;
        this.muted = Boolean(s.sfxMuted);
        this._bound = false;
        this._unsubSettings = null;
        this._unsubAudio = null;
    }

    init() {
        if (typeof window === 'undefined') return;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        if (!this._bound) {
            this._bound = true;
            this._unsubSettings = settingsStore.subscribe((s) => {
                this.setVolume(s.sfxVolume);
                this.muted = Boolean(s.sfxMuted);
            });
            this._unsubAudio = eventBus.on('audio:play', (payload) => this.handleEvent(payload));
        }
    }

    destroy() {
        if (this._unsubSettings) this._unsubSettings();
        if (this._unsubAudio) this._unsubAudio();
        this._unsubSettings = null;
        this._unsubAudio = null;
        this._bound = false;
    }

    setVolume(val) {
        const num = Number(val);
        this.volume = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0.65;
    }

    handleEvent(payload) {
        if (!payload || !payload.type) return;
        switch (payload.type) {
            case 'moveClick': this.playMoveClick(); break;
            case 'attackMoveClick': this.playAttackMoveClick(); break;
            case 'skillCast': this.playSkillCast(payload.slot || 'Q'); break;
            case 'flash': this.playFlash(); break;
            case 'cleanse': this.playCleanse(); break;
            case 'skillHit': this.playSkillHit(Boolean(payload.isBonus)); break;
            case 'damageTaken': this.playDamageTaken(); break;
            case 'closeDodge': this.playCloseDodge(); break;
            case 'killOrRankUp': this.playKillOrRankUp(); break;
            default: break;
        }
    }

    _ready() {
        if (this.muted || this.volume <= 0.01) return false;
        if (!this.ctx) this.init();
        return Boolean(this.ctx);
    }

    _playTone(type, startFreq, endFreq, peakGain, duration, delay = 0) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, now);
        if (endFreq !== startFreq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(peakGain * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.01);
    }

    playMoveClick() {
        this._playTone('triangle', 520, 240, 0.12, 0.045);
    }

    playAttackMoveClick() {
        this._playTone('sawtooth', 680, 320, 0.14, 0.055);
    }

    playSkillCast(slot = 'Q') {
        if (!this._ready()) return;
        const cfg = SKILL_PROFILES[slot] || SKILL_PROFILES.R;
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = cfg.type1;
        osc1.frequency.setValueAtTime(cfg.f1[0], now);
        if (cfg.f1.length === 3) {
            osc1.frequency.exponentialRampToValueAtTime(cfg.f1[1], now + 0.08);
            osc1.frequency.exponentialRampToValueAtTime(cfg.f1[2], now + 0.18);
        } else {
            osc1.frequency.exponentialRampToValueAtTime(cfg.f1[1], now + (slot === 'R' ? 0.35 : 0.16));
        }

        osc2.type = cfg.type2;
        osc2.frequency.setValueAtTime(cfg.f2[0], now);
        osc2.frequency.exponentialRampToValueAtTime(cfg.f2[1], now + (slot === 'R' ? 0.38 : 0.15));

        gain.gain.setValueAtTime(cfg.gain * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.dur);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + cfg.dur + 0.03);
        osc2.stop(now + cfg.dur + 0.03);
    }

    playFlash() {
        const freqs = [1046.5, 1318.5, 1567.98, 2093.0];
        for (let i = 0; i < freqs.length; i++) {
            this._playTone('sine', freqs[i], freqs[i] * 1.4, 0.15, 0.18, i * 0.025);
        }
    }

    playCleanse() {
        const notes = [659.25, 987.77, 1318.5, 1760.0];
        for (let i = 0; i < notes.length; i++) {
            this._playTone('sine', notes[i], notes[i] * 1.12, 0.16, 0.22, i * 0.03);
        }
    }

    playSkillHit(isBonusMark = false) {
        this._playTone(
            isBonusMark ? 'sawtooth' : 'triangle',
            isBonusMark ? 880 : 540,
            isBonusMark ? 1680 : 180,
            isBonusMark ? 0.28 : 0.22,
            0.15
        );
    }

    playDamageTaken() {
        this._playTone('sawtooth', 175, 55, 0.32, 0.23);
    }

    playCloseDodge() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.06);
        gain.gain.setValueAtTime(0.16 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
    }

    playKillOrRankUp() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        for (let i = 0; i < notes.length; i++) {
            this._playTone('triangle', notes[i], notes[i], 0.20, 0.25, i * 0.065);
        }
    }
}

export const soundSynthesizer = new SoundSynthesizer();
