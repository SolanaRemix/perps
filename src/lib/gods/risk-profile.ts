/** Balanced pilot. An engineering cap, not a promise of profit. */

export const BALANCED_PILOT = {
  name: "balanced",
  riskFraction: 0.005,
  dailyLossFraction: 0.02,
  weeklyLossFraction: 0.06,
  drawdownPct: 6,
  leverageCeiling: 3,
  pilotSlots: 3,
  protocolSlots: 9,
} as const;

export function collateralForRisk(equityUsd: number, stopDistanceFraction: number, leverage: number): number {
  if (!(equityUsd > 0) || !(stopDistanceFraction > 0) || !(leverage > 0)) return 0;
  const riskUsd = equityUsd * BALANCED_PILOT.riskFraction;
  const sizeUsd = riskUsd / stopDistanceFraction;
  return sizeUsd / leverage;
}

export function balancedLimits(capitalUsd: number): {
  leverageLimit: number;
  maxDrawdownPct: number;
  dailyLossLimitUsd: number;
  weeklyLossLimitUsd: number;
  maxOpenPositions: number;
} {
  const capital = Number.isFinite(capitalUsd) && capitalUsd > 0 ? capitalUsd : 0;
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    leverageLimit: BALANCED_PILOT.leverageCeiling,
    maxDrawdownPct: BALANCED_PILOT.drawdownPct,
    dailyLossLimitUsd: round(capital * BALANCED_PILOT.dailyLossFraction),
    weeklyLossLimitUsd: round(capital * BALANCED_PILOT.weeklyLossFraction),
    maxOpenPositions: BALANCED_PILOT.pilotSlots,
  };
}
