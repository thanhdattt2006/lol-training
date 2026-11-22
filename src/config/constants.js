/**
 * Hằng số vật lý, bản đồ, máu theo ô (3-4-5) và cấu hình mặc định
 * của LoL Mid-Lane Mechanics Trainer.
 */

export const ISO_Y_SCALE = 0.76;

export const MAP_ASSET_PATH = './src/assets/maps/midlane_map.jpg';

export const MAP_CROP = Object.freeze({
    SX_RATIO: 0.08,
    SY_RATIO: 0.04,
    SW_RATIO: 0.84,
    SH_RATIO: 0.78,
    DEST_WIDTH: 1920,
    DEST_HEIGHT: 1460
});

export const WORLD = Object.freeze({
    WIDTH: 2600,
    HEIGHT: 1800,
    PLAYABLE_RX: 980,
    PLAYABLE_RY: 680,
    ARENA_RX: 620,
    ARENA_RY: 430,
    PATROL_RX: 730,
    PATROL_RY: 510,
    TURRET_ALLY: Object.freeze({ x: -780, y: 490 }),
    TURRET_ENEMY: Object.freeze({ x: 780, y: -490 })
});

export const BUSH_ZONES = Object.freeze([
    Object.freeze({
        id: 'top_left_bush',
        x: -495,
        y: -335,
        rx: 180,
        ry: 68,
        angle: -0.62
    }),
    Object.freeze({
        id: 'bottom_right_bush',
        x: 525,
        y: 355,
        rx: 185,
        ry: 68,
        angle: -0.72
    })
]);

export const UNIT_HP = Object.freeze({
    CASTER_MINION: 3,
    MELEE_MINION: 4,
    CHAMPION: 5
});

export const CAMERA_CONFIG = Object.freeze({
    PAN_MARGIN: 38,
    BASE_PAN_SPEED: 850,
    LOCK_FOLLOW_FACTOR: 0.52,
    LERP_SPEED: 8,
    MAX_PAN_X: 560,
    MAX_PAN_Y: 380
});

export const DEFAULT_SETTINGS = Object.freeze({
    cursorStyle: 'modern',
    cursorSensitivity: 1.0,
    rawInputSensitivity: false,
    cursorScale: 1.0,
    cameraPanSpeed: 1.0,
    cameraLocked: true,
    cameraZoom: 1.0,
    castMode: 'quick_indicator',
    castOnAnotherPress: true,
    attackMoveOnCursor: true,
    slotQuickCast: Object.freeze({ Q: true, W: true, E: true, R: true, D: true, F: true }),
    showHitbox: false,
    showAttackRange: false,
    championId: 'ezreal',
    summonerD: 'summoner_flash',
    summonerF: 'summoner_heal',
    sfxVolume: 0.65,
    sfxMuted: false,
    highGraphics: true,
    fpsCap: 0,
    brightness: 1.0,
    contrast: 1.0,
    saturation: 1.0,
    colorblindMode: false,
    hudScale: 1.0,
    minimapScale: 1.0
});
