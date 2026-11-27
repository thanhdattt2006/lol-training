/**
 * Shared 2.5D sprite-sheet descriptor factories for Champions, Lane Bots,
 * Perimeter Casters, and Minions (consistent 4x4 16-frame and 2x2 4-frame layouts).
 */

const CHAMPION_ANIMS = Object.freeze({
    idle: Object.freeze([0, 1, 2, 3, 2, 1]),
    walk: Object.freeze([4, 5, 6, 7]),
    cast: Object.freeze([8, 9, 10, 11]),
    ult: Object.freeze([12, 13, 14, 15])
});

const MINION_ANIMS = Object.freeze({
    idle: Object.freeze([0, 1, 2, 3]),
    walk: Object.freeze([0, 1, 2, 3]),
    cast: Object.freeze([0, 1, 2, 3]),
    ult: Object.freeze([0, 1, 2, 3])
});

export function createChampionSpriteConfig(sheetUrl, overrides = {}) {
    return Object.freeze({
        sheetUrl,
        cellWidth: 400,
        cellHeight: 400,
        cols: 4,
        rows: 4,
        frameCount: 16,
        animations: CHAMPION_ANIMS,
        anchorX: 0.5,
        anchorY: 0.955,
        drawHeight: 112,
        barOffsetY: -108,
        pixelArt: false,
        ...overrides
    });
}

export function createMinionSpriteConfig(sheetUrl, overrides = {}) {
    return Object.freeze({
        sheetUrl,
        cellWidth: 320,
        cellHeight: 320,
        cols: 2,
        rows: 2,
        frameCount: 4,
        animations: MINION_ANIMS,
        anchorX: 0.5,
        anchorY: 0.945,
        drawHeight: 68,
        barOffsetY: -62,
        pixelArt: false,
        ...overrides
    });
}

export const MINION_SPRITES = Object.freeze({
    melee: createMinionSpriteConfig('./src/assets/character/minion_melee_sheet.png', {
        drawHeight: 70,
        barOffsetY: -64
    }),
    caster: createMinionSpriteConfig('./src/assets/character/minion_caster_sheet.png', {
        drawHeight: 66,
        barOffsetY: -60
    })
});
