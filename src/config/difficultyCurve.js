/**
 * Cast-count-driven progressive difficulty curve (Tier 1 -> Tier 10).
 * Enemy projectile speeds and cast times stay 100% locked to authentic LoL values (1.0x).
 * Only enemy cast cadence (hazardInterval) and simultaneous hazard cap scale up strictly
 * based on how many skills enemy bots have cast (`enemySkillsCast`), independent of score,
 * dodge quality, or wall-clock time.
 */

export const CAST_DIFFICULTY_TIERS = Object.freeze([
    Object.freeze({ tier: 1, minCasts: 0, hazardInterval: 2.35, maxSimultaneousHazards: 1 }),
    Object.freeze({ tier: 2, minCasts: 6, hazardInterval: 2.05, maxSimultaneousHazards: 1 }),
    Object.freeze({ tier: 3, minCasts: 13, hazardInterval: 1.80, maxSimultaneousHazards: 2 }),
    Object.freeze({ tier: 4, minCasts: 22, hazardInterval: 1.58, maxSimultaneousHazards: 2 }),
    Object.freeze({ tier: 5, minCasts: 33, hazardInterval: 1.38, maxSimultaneousHazards: 2 }),
    Object.freeze({ tier: 6, minCasts: 46, hazardInterval: 1.20, maxSimultaneousHazards: 3 }),
    Object.freeze({ tier: 7, minCasts: 61, hazardInterval: 1.04, maxSimultaneousHazards: 3 }),
    Object.freeze({ tier: 8, minCasts: 79, hazardInterval: 0.90, maxSimultaneousHazards: 3 }),
    Object.freeze({ tier: 9, minCasts: 99, hazardInterval: 0.78, maxSimultaneousHazards: 4 }),
    Object.freeze({ tier: 10, minCasts: 123, hazardInterval: 0.68, maxSimultaneousHazards: 4 })
]);

export const DIFFICULTY_CURVE = Object.freeze({
    MAX_TIER: CAST_DIFFICULTY_TIERS.length,
    BOT_START: Object.freeze({
        botDodgeChance: 0.22,
        botJiggleInterval: 1.35,
        botReactionCooldown: 1.05
    }),
    BOT_END: Object.freeze({
        botDodgeChance: 0.72,
        botJiggleInterval: 0.62,
        botReactionCooldown: 0.52
    })
});

function lerp(a, b, t) {
    return a + (b - a) * t;
}

/**
 * Resolves progressive difficulty strictly from cast counts.
 * @param {object|number} input Either `{ enemySkillsCast, playerSkillsCast, usePlayerCasts }`
 *                              or a raw numeric `enemySkillsCast` count.
 */
export function getDifficultyState(input = 0) {
    const opts = typeof input === 'object' && input !== null
        ? input
        : { enemySkillsCast: input };

    const activeCastCount = Math.max(
        0,
        Math.floor(Number(opts.usePlayerCasts ? opts.playerSkillsCast : opts.enemySkillsCast) || 0)
    );

    let entry = CAST_DIFFICULTY_TIERS[0];
    for (let i = CAST_DIFFICULTY_TIERS.length - 1; i >= 0; i--) {
        if (activeCastCount >= CAST_DIFFICULTY_TIERS[i].minCasts) {
            entry = CAST_DIFFICULTY_TIERS[i];
            break;
        }
    }

    const t = (entry.tier - 1) / (DIFFICULTY_CURVE.MAX_TIER - 1);
    const { BOT_START, BOT_END } = DIFFICULTY_CURVE;

    return {
        tier: entry.tier,
        castCount: activeCastCount,
        progress: Number(t.toFixed(3)),
        hazardInterval: entry.hazardInterval,
        windupMult: 1.0,
        hazardSpeedMult: 1.0,
        maxSimultaneousHazards: entry.maxSimultaneousHazards,
        botDodgeChance: Number(lerp(BOT_START.botDodgeChance, BOT_END.botDodgeChance, t).toFixed(3)),
        botJiggleInterval: Number(lerp(BOT_START.botJiggleInterval, BOT_END.botJiggleInterval, t).toFixed(3)),
        botReactionCooldown: Number(lerp(BOT_START.botReactionCooldown, BOT_END.botReactionCooldown, t).toFixed(3))
    };
}
