/**
 * Cursor preset metadata: real PNG assets from src/assets/common/,
 * normalized display sizes, and exact pixel-ratio hotspots, plus a Hextech SVG
 * data-URI reticle for skill aiming states.
 */
const CAST_CROSSHAIR_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" fill="none">
    <circle cx="24" cy="24" r="14" stroke="#00e5ff" stroke-width="2.4" stroke-dasharray="6 4"/>
    <circle cx="24" cy="24" r="4" fill="#00e5ff"/>
    <line x1="24" y1="3" x2="24" y2="13" stroke="#00e5ff" stroke-width="2.6"/>
    <line x1="24" y1="35" x2="24" y2="45" stroke="#00e5ff" stroke-width="2.6"/>
    <line x1="3" y1="24" x2="13" y2="24" stroke="#00e5ff" stroke-width="2.6"/>
    <line x1="35" y1="24" x2="45" y2="24" stroke="#00e5ff" stroke-width="2.6"/>
</svg>`.trim();

export const CURSOR_PNG_PATHS = Object.freeze([
    './src/assets/common/new_cursor.png',
    './src/assets/common/old_cursor.png',
    './src/assets/common/new_cursor_enemy.png',
    './src/assets/common/old_cursor_enemy.png'
]);

export const CURSOR_PRESETS = Object.freeze({
    modern_default: Object.freeze({
        src: './src/assets/common/new_cursor.png',
        size: 36,
        hotspotX: 0.051,
        hotspotY: 0.015,
        hotspotType: 'topleft'
    }),
    legacy_default: Object.freeze({
        src: './src/assets/common/old_cursor.png',
        size: 40,
        hotspotX: 0.055,
        hotspotY: 0.024,
        hotspotType: 'topleft'
    }),
    modern_enemy: Object.freeze({
        src: './src/assets/common/new_cursor_enemy.png',
        size: 40,
        hotspotX: 0.025,
        hotspotY: 0.025,
        hotspotType: 'topleft'
    }),
    legacy_enemy: Object.freeze({
        src: './src/assets/common/old_cursor_enemy.png',
        size: 40,
        hotspotX: 0.025,
        hotspotY: 0.025,
        hotspotType: 'topleft'
    }),
    cast_crosshair: Object.freeze({
        src: `data:image/svg+xml;utf8,${encodeURIComponent(CAST_CROSSHAIR_SVG)}`,
        size: 44,
        hotspotX: 0.5,
        hotspotY: 0.5,
        hotspotType: 'center'
    })
});

export function resolveCursorPreset(style, state) {
    if (state === 'cast') return CURSOR_PRESETS.cast_crosshair;
    const prefix = style === 'legacy' ? 'legacy' : 'modern';
    const suffix = state === 'enemy' || state === 'attack_move' ? 'enemy' : 'default';
    return CURSOR_PRESETS[`${prefix}_${suffix}`] || CURSOR_PRESETS.modern_default;
}
