import { drawEzreal } from './drawEzreal.js';
import { drawLux } from './drawLux.js';
import { drawMorgana } from './drawMorgana.js';
import { drawBlitzcrank } from './drawBlitzcrank.js';
import { drawThresh } from './drawThresh.js';
import { drawNidalee } from './drawNidalee.js';
import { drawYasuo, drawZed } from './drawLaneTargets.js';
import { drawAhri, drawPyke, drawXerath, drawVelkoz } from './drawBossCasters.js';

export { drawMinionArt } from './drawMinions.js';

/** Lookup table mapping champion/bot IDs to their 2.5D art renderer. */
export const CHAMPION_ART_RENDERERS = Object.freeze({
    ezreal: drawEzreal,
    lux: drawLux,
    ahri: drawAhri,
    yasuo: drawYasuo,
    zed: drawZed,
    morgana: drawMorgana,
    blitzcrank: drawBlitzcrank,
    thresh: drawThresh,
    nidalee: drawNidalee,
    pyke: drawPyke,
    xerath: drawXerath,
    velkoz: drawVelkoz
});

/** Render a champion or target bot by ID, falling back cleanly if an ID is unknown. */
export function drawChampionArt(id, ctx, entity, elapsedTime) {
    const renderer = CHAMPION_ART_RENDERERS[id] || drawEzreal;
    renderer(ctx, entity, elapsedTime);
}
