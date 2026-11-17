/**
 * Helper cung cấp URL tài nguyên hình ảnh chính thức từ Riot Games Data Dragon CDN.
 */

export const DDRAGON_VERSION = '16.22.1';
export const DDRAGON_BASE = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}`;

export function getChampIcon(champKey) {
    return `${DDRAGON_BASE}/img/champion/${champKey}.png`;
}

export function getSplashArt(champKey, skin = 0) {
    return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champKey}_${skin}.jpg`;
}

export function getSpellIcon(spellFile) {
    return `${DDRAGON_BASE}/img/spell/${spellFile}`;
}

export function getPassiveIcon(passiveFile) {
    return `${DDRAGON_BASE}/img/passive/${passiveFile}`;
}

export function getMinimapUrl() {
    return `${DDRAGON_BASE}/img/map/map11.png`;
}
