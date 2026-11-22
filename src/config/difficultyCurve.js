/**
 * Single unified progressive difficulty curve (Tier 1 -> Tier 10).
 * Starts accessible and smoothly scales enemy cast cadence, windup speed,
 * projectile speed, simultaneous hazard cap, and target-bot dodge skill over time.
 */

export const DIFFICULTY_CURVE = Object.freeze({
    SECONDS_PER_TIER: 30,
    SCORE_PER_TIER: 2200,
    MAX_TIER: 10,
    START: Object.freeze({
        hazardInterval: 2.50,
        windupMult: 1.25,
        hazardSpeedMult: 0.85,
        botDodgeChance: 0.20,
        botJiggleInterval: 1.35,
        botReactionCooldown: 1.10
    }),
    END: Object.freeze({
        hazardInterval: 1.05,
        windupMult: 0.88,
        hazardSpeedMult: 1.08,
        botDodgeChance: 0.70,
        botJiggleInterval: 0.62,
        botReactionCooldown: 0.55
    })
});

function lerp(a, b, t) {
    return a + (b - a) * t;
}

/**
 * Computes current progressive difficulty parameters from elapsed match time & score.
 */
export function getDifficultyState(timeSurvived = 0, score = 0) {
    const safeTime = Math.max(0, Number(timeSurvived) || 0);
    const safeScore = Math.max(0, Number(score) || 0);
    const timeProgress = safeTime / DIFFICULTY_CURVE.SECONDS_PER_TIER;
    const scoreProgress = Math.min(2.0, safeScore / DIFFICULTY_CURVE.SCORE_PER_TIER) * 0.45;
    const levelFloat = Math.min(DIFFICULTY_CURVE.MAX_TIER - 1, timeProgress + scoreProgress);
    const t = levelFloat / (DIFFICULTY_CURVE.MAX_TIER - 1);
    const tier = Math.max(1, Math.min(DIFFICULTY_CURVE.MAX_TIER, 1 + Math.floor(levelFloat)));

    const maxSimultaneousHazards = tier >= 6 || safeTime >= 120 ? 3 : tier >= 3 || safeTime >= 45 ? 2 : 1;
    const { START, END } = DIFFICULTY_CURVE;

    return {
        tier,
        progress: t,
        hazardInterval: Number(lerp(START.hazardInterval, END.hazardInterval, t).toFixed(3)),
        windupMult: Number(lerp(START.windupMult, END.windupMult, t).toFixed(3)),
        hazardSpeedMult: Number(lerp(START.hazardSpeedMult, END.hazardSpeedMult, t).toFixed(3)),
        maxSimultaneousHazards,
        botDodgeChance: Number(lerp(START.botDodgeChance, END.botDodgeChance, t).toFixed(3)),
        botJiggleInterval: Number(lerp(START.botJiggleInterval, END.botJiggleInterval, t).toFixed(3)),
        botReactionCooldown: Number(lerp(START.botReactionCooldown, END.botReactionCooldown, t).toFixed(3))
    };
}
