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
    ARENA_RX: 410,
    ARENA_RY: 295,
    PATROL_RX: 465,
    PATROL_RY: 335,
    TURRET_ALLY: Object.freeze({ x: -640, y: 390 }),
    TURRET_ENEMY: Object.freeze({ x: 640, y: -390 })
});

export const BUSH_ZONES = Object.freeze([
    Object.freeze({
        id: 'top_left_bush',
        x: -315,
        y: -215,
        rx: 162,
        ry: 58,
        angle: -0.62
    }),
    Object.freeze({
        id: 'bottom_right_bush',
        x: 375,
        y: 245,
        rx: 165,
        ry: 58,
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
    LOCK_FOLLOW_FACTOR: 0.25,
    LERP_SPEED: 8,
    MAX_PAN_X: 380,
    MAX_PAN_Y: 260
});

export const DIFFICULTY_PROFILES = Object.freeze({
    easy: Object.freeze({
        hazardInterval: 2.35,
        speedUpFloor: 0.78,
        hazardSpeedMult: 0.72,
        windupMult: 1.30,
        maxSimultaneousHazards: 1,
        botDodgeChance: 0.18,
        botJiggleInterval: 1.35,
        botReactionCooldown: 1.10
    }),
    normal: Object.freeze({
        hazardInterval: 1.75,
        speedUpFloor: 0.72,
        hazardSpeedMult: 0.85,
        windupMult: 1.15,
        maxSimultaneousHazards: 2,
        botDodgeChance: 0.38,
        botJiggleInterval: 1.00,
        botReactionCooldown: 0.85
    }),
    hard: Object.freeze({
        hazardInterval: 1.30,
        speedUpFloor: 0.68,
        hazardSpeedMult: 0.96,
        windupMult: 1.00,
        maxSimultaneousHazards: 2,
        botDodgeChance: 0.62,
        botJiggleInterval: 0.72,
        botReactionCooldown: 0.62
    }),
    challenger: Object.freeze({
        hazardInterval: 0.96,
        speedUpFloor: 0.65,
        hazardSpeedMult: 1.08,
        windupMult: 0.90,
        maxSimultaneousHazards: 3,
        botDodgeChance: 0.78,
        botJiggleInterval: 0.55,
        botReactionCooldown: 0.50
    })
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
    difficulty: 'normal',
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
