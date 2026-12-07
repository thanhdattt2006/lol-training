/**
 * Registry mapping every 2.5D spell VFX visualStyle to its aligned 2x2 sprite sheet cell.
 * Every cell is center-pivoted at (0.5, 0.5) inside a 256x256 cell (512x512 sheet) and points RIGHT (+X).
 */

export const VFX_SHEETS = Object.freeze({
    ezreal: './src/assets/vfx/ezreal_vfx_sheet.png',
    lux: './src/assets/vfx/lux_vfx_sheet.png',
    caster: './src/assets/vfx/caster_vfx_sheet.png',
    phase17: './src/assets/vfx/phase17_vfx_sheet.png'
});

export const VFX_SHEET_URLS = Object.freeze(Object.values(VFX_SHEETS));

export const VFX_CELL_SIZE = 256;

export const VFX_SPRITES = Object.freeze({
    // --- Ezreal VFX Sheet (2x2) ---
    ezreal_q: Object.freeze({ sheetUrl: VFX_SHEETS.ezreal, col: 0, row: 0, width: 118, height: 76, offsetX: -10 }),
    ezreal_w: Object.freeze({ sheetUrl: VFX_SHEETS.ezreal, col: 1, row: 0, width: 88, height: 88, spinSpeed: 5.5 }),
    ezreal_e: Object.freeze({ sheetUrl: VFX_SHEETS.ezreal, col: 0, row: 1, width: 58, height: 58 }),
    ezreal_r: Object.freeze({ sheetUrl: VFX_SHEETS.ezreal, col: 1, row: 1, width: 165, height: 196, offsetX: -12 }),

    // --- Lux VFX Sheet (2x2) ---
    lux_q: Object.freeze({ sheetUrl: VFX_SHEETS.lux, col: 0, row: 0, width: 96, height: 78 }),
    lux_w: Object.freeze({ sheetUrl: VFX_SHEETS.lux, col: 1, row: 0, width: 94, height: 94, spinSpeed: 15.0 }),
    lux_e_orb: Object.freeze({ sheetUrl: VFX_SHEETS.lux, col: 0, row: 1, width: 64, height: 64, spinSpeed: 5.0 }),
    lux_e_core: Object.freeze({ sheetUrl: VFX_SHEETS.lux, col: 0, row: 1, width: 96, height: 96, spinSpeed: 2.2 }),
    snare_cage: Object.freeze({ sheetUrl: VFX_SHEETS.lux, col: 1, row: 1, width: 112, height: 78, spinSpeed: 1.6 }),

    // --- Perimeter Caster VFX Sheet (2x2) ---
    thresh_q: Object.freeze({ sheetUrl: VFX_SHEETS.caster, col: 0, row: 0, width: 98, height: 80, offsetX: 6 }),
    blitz_q: Object.freeze({ sheetUrl: VFX_SHEETS.caster, col: 1, row: 0, width: 96, height: 78, offsetX: 4 }),
    morgana_q: Object.freeze({ sheetUrl: VFX_SHEETS.caster, col: 0, row: 1, width: 110, height: 86, offsetX: -8 }),
    nidalee_q: Object.freeze({ sheetUrl: VFX_SHEETS.caster, col: 1, row: 1, width: 146, height: 52, offsetX: -8 }),
    pyke_q: Object.freeze({ sheetUrl: VFX_SHEETS.caster, col: 1, row: 1, width: 136, height: 54, offsetX: -4 }),

    // --- Phase 17 VFX Sheet (2x2) ---
    ahri_q: Object.freeze({ sheetUrl: VFX_SHEETS.phase17, col: 0, row: 0, width: 82, height: 82, spinSpeed: 6.5 }),
    ahri_e: Object.freeze({ sheetUrl: VFX_SHEETS.phase17, col: 1, row: 0, width: 86, height: 76 }),
    zed_q: Object.freeze({ sheetUrl: VFX_SHEETS.phase17, col: 0, row: 1, width: 72, height: 72, spinSpeed: 18.0 }),
    velkoz_q: Object.freeze({ sheetUrl: VFX_SHEETS.phase17, col: 1, row: 1, width: 96, height: 68, offsetX: -6 })
});

export function getVfxSpriteConfig(key) {
    return VFX_SPRITES[key] || null;
}
