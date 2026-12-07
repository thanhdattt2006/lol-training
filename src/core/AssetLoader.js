/**
 * Bộ quản lý và bộ nhớ đệm (Cache) hình ảnh cho Map nội bộ và Icon Riot Data Dragon.
 */

import { MAP_ASSET_PATH } from '../config/constants.js';
import { getMinimapUrl } from '../config/ddragon.js';
import { RANKS } from '../config/ranks.js';
import { CHAMPIONS, LANE_TARGET_VARIANTS } from '../data/champions.data.js';
import { SKILLS } from '../data/skills.data.js';
import { MINION_SPRITES } from '../data/sprites.data.js';
import { SUMMONER_SPELLS } from '../data/summoners.data.js';
import { PERIMETER_CASTERS } from '../data/perimeterCasters.data.js';
import { VFX_SHEET_URLS } from '../data/vfxSprites.data.js';

export class AssetLoader {
    constructor() {
        this.images = new Map();
        this.pendingLoads = new Map();
    }

    /**
     * Lấy hoặc tạo phần tử Image trong cache; không đặt crossOrigin với đường dẫn cục bộ.
     * @param {string} url
     * @returns {HTMLImageElement | null}
     */
    getImage(url) {
        if (!url) return null;
        if (this.images.has(url)) {
            return this.images.get(url);
        }

        const img = new Image();
        if (url.startsWith('http://') || url.startsWith('https://')) {
            img.crossOrigin = 'anonymous';
        }
        img.src = url;
        this.images.set(url, img);
        return img;
    }

    isReady(url) {
        const img = this.images.get(url);
        return Boolean(img && img.complete && img.naturalWidth > 0);
    }

    loadImage(url) {
        if (!url) return Promise.resolve({ url, image: null, ok: false });
        if (this.isReady(url)) {
            return Promise.resolve({ url, image: this.images.get(url), ok: true });
        }
        if (this.pendingLoads.has(url)) {
            return this.pendingLoads.get(url);
        }

        const img = this.getImage(url);
        const promise = new Promise((resolve) => {
            const finish = (ok) => {
                this.pendingLoads.delete(url);
                resolve({ url, image: img, ok });
            };
            img.addEventListener('load', () => finish(true), { once: true });
            img.addEventListener('error', () => finish(false), { once: true });
        });

        this.pendingLoads.set(url, promise);
        return promise;
    }

    preload(urls) {
        const uniqueUrls = Array.from(new Set(urls.filter(Boolean)));
        return Promise.all(uniqueUrls.map((url) => this.loadImage(url)));
    }

    /**
     * Nạp trước toàn bộ Map, Tướng, Kỹ năng, Phép bổ trợ và Minimap.
     */
    preloadGameAssets() {
        const urls = [MAP_ASSET_PATH, getMinimapUrl()];

        for (const champ of Object.values(CHAMPIONS)) {
            urls.push(champ.portraitUrl, champ.passiveIconUrl, champ.spriteConfig?.url, champ.spriteConfig?.sheetUrl);
        }
        for (const bot of Object.values(LANE_TARGET_VARIANTS)) {
            urls.push(bot.portraitUrl, bot.spriteConfig?.url, bot.spriteConfig?.sheetUrl);
        }
        for (const mSprite of Object.values(MINION_SPRITES)) {
            urls.push(mSprite.sheetUrl);
        }
        for (const skill of Object.values(SKILLS)) {
            urls.push(skill.iconUrl);
        }
        for (const spell of Object.values(SUMMONER_SPELLS)) {
            urls.push(spell.iconUrl);
        }
        for (const caster of Object.values(PERIMETER_CASTERS)) {
            urls.push(caster.portraitUrl, caster.spriteConfig?.sheetUrl);
        }

        for (const rank of RANKS) {
            urls.push(rank.iconUrl);
        }

        urls.push(
            ...VFX_SHEET_URLS,
            './src/assets/common/new_cursor.png',
            './src/assets/common/old_cursor.png',
            './src/assets/common/new_cursor_enemy.png',
            './src/assets/common/old_cursor_enemy.png'
        );

        return this.preload(urls);
    }
}

export const assetLoader = new AssetLoader();
