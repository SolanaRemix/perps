import {
  CLOSE_FEE_BPS,
  MAINT_BPS,
  MAX_LEVERAGE,
  MIN_LEVERAGE,
  OPEN_FEE_BPS,
  marketOf,
  type Asset,
} from "./markets.ts";
import type { Policy, Position, Side } from "./types.ts";

export function liquidationPrice(entry: number, leverage: number, side: Side): number {
  const inv = 1 / leverage;
  const buffer = (MAINT_BPS + CLOSE_FEE_BPS) / 10_000;
  if (side === "long") return entry * (1 - inv + buffer);
  return entry * (1 + inv - buffer);
}

export function liquidationDistance(mark: number, liq: number, side: Side): number {
  if (!(mark > 0)) return 0;
  if (side === "long") return (mark - liq) / mark;
  return (liq - mark) / mark;
}

export function openFeeUsd(sizeUsd: number): number {
  return sizeUsd * (OPEN_FEE_BPS / 10_000);
}

export function closeFeeUsd(sizeUsd: number): number {
  return sizeUsd * (CLOSE_FEE_BPS / 10_000);
}

export type EntryRequest = {
  asset: Asset;
  side: Side;
  leverage: number;
  collateralUsd: number;
  slippageBps: number;
  markPrice: number;
  volume24h: number;
  referencePrice: number | null;
  markAgeMs: number;
  referenceAgeMs: number | null;
  markOk: boolean;
  /** Remaining authorized capital. Not a wallet balance. */
  authorizedRemainingUsd: number;
  openPositions: number;
  assetExposureUsd: number;
  tradesToday: number;
  mode: "autopilot" | "manual";
  confidence?: number;
};

export function reviewEntry(
  policy: Policy,
  req: EntryRequest,
  positions: Position[],
): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const spec = marketOf(req.asset);
  if (policy.emergency) reasons.push("Emergency stop is on. New risk is blocked.");
  if (policy.engine !== "running" && req.mode === "autopilot") {
    reasons.push("Engine is stopped.");
  }
  if (policy.haltReason && req.mode === "autopilot") {
    reasons.push(`Halted: ${policy.haltReason}`);
  }
  if (!policy.markets[req.asset]) reasons.push(`${req.asset} is not an approved market.`);
  if (!req.markOk) reasons.push("Jupiter mark is down. No new risk.");
  if (!(req.markPrice > 0)) reasons.push("Mark price is missing.");
  if (req.markAgeMs > 45_000) reasons.push("Jupiter mark is stale.");
  if (req.referencePrice == null || req.referenceAgeMs == null) {
    reasons.push("Reference candles are missing. Entries require two sources.");
  } else if (req.referenceAgeMs > 45 * 60_000) {
    reasons.push("Reference candles are stale.");
  } else if (Math.abs(req.markPrice - req.referencePrice) / req.markPrice > 0.02) {
    reasons.push("Jupiter mark and reference close disagree by more than 2%.");
  }
  if (req.volume24h < policy.minLiquidityUsd) {
    reasons.push("24h Jupiter volume is under the liquidity floor.");
  }
  if (req.slippageBps > policy.maxSlippageBps) {
    reasons.push("Requested slippage exceeds the slippage cap.");
  }
  if (req.confidence != null && req.confidence + 1e-9 < policy.minConfidence) {
    reasons.push("Signal confidence is under the minimum.");
  }
  if (req.leverage < spec.minLeverage - 1e-9 || req.leverage > spec.maxLeverage + 1e-9) {
    reasons.push(`Leverage must sit inside ${spec.minLeverage}x–${spec.maxLeverage}x for this JLP market.`);
  }
  if (req.mode === "autopilot" && req.leverage > policy.leverageLimit + 1e-9) {
    reasons.push(`Leverage is above the autopilot cap of ${policy.leverageLimit}x.`);
  }
  if (req.mode === "autopilot" && req.leverage > 10) {
    reasons.push("Autopilot will not use leverage above 10x.");
  }
  if (req.leverage > MAX_LEVERAGE || req.leverage < MIN_LEVERAGE) {
    reasons.push("Leverage is outside the venue range.");
  }
  const tight = req.leverage > 5;
  if (tight && !policy.advancedLeverageAuthorized) {
    reasons.push("Leverage above 5x needs advanced authorization.");
  }
  if (tight && !policy.highRiskConfirmedAt) {
    reasons.push("Type the high-risk phrase before using leverage above 5x.");
  }
  if (!(req.collateralUsd >= 10)) reasons.push("Collateral must be at least $10.");
  if (req.collateralUsd > policy.maxCollateralPerPositionUsd + 1e-6) {
    reasons.push("Collateral is above the per-position maximum.");
  }
  if (req.collateralUsd > policy.maxTradingCapitalUsd + 1e-6) {
    reasons.push("Collateral is above the authorized trading-capital limit.");
  }
  const size = req.collateralUsd * req.leverage;
  const fee = openFeeUsd(size);
  if (fee > req.collateralUsd * 0.05 && !policy.highRiskConfirmedAt) {
    reasons.push("Estimated open fee would consume more than 5% of collateral.");
  }
  if (req.collateralUsd + fee > req.authorizedRemainingUsd + 1e-6) {
    reasons.push("This would exceed authorized trading capital.");
  }
  const used = positions.reduce((s, p) => s + p.collateralUsd, 0);
  if (used + req.collateralUsd > policy.collateralLimitUsd + 1e-6) {
    reasons.push("Total collateral limit would be exceeded.");
  }
  if (used + req.collateralUsd > policy.maxTradingCapitalUsd + 1e-6) {
    reasons.push("Authorized trading capital would be exceeded.");
  }
  if (positions.length >= policy.maxOpenPositions || req.openPositions >= policy.maxOpenPositions) {
    reasons.push("Open-position limit reached.");
  }
  if (positions.some((p) => p.asset === req.asset)) {
    reasons.push("This market already has an open position. A second position is blocked.");
  }
  if (req.assetExposureUsd + size > policy.maxMarketExposureUsd) {
    reasons.push("Market exposure cap would be exceeded.");
  }
  if (req.tradesToday >= policy.maxDailyTrades) reasons.push("Daily trade count reached.");
  const liq = liquidationPrice(req.markPrice, req.leverage, req.side);
  const dist = liquidationDistance(req.markPrice, liq, req.side);
  if (dist < 0.001) reasons.push("Liquidation distance is inside noise. Refused.");
  if (dist * 100 < policy.minLiquidationDistancePct - 1e-9) {
    reasons.push(
      `Liquidation distance is under the ${policy.minLiquidationDistancePct}% safety floor.`,
    );
  }
  if (dist < 0.008 && !policy.highRiskConfirmedAt) {
    reasons.push("Liquidation distance is under 0.8%. High-risk confirmation is required.");
  }
  return { ok: reasons.length === 0, reasons };
}

export function stopsFor(
  entry: number,
  side: Side,
  stopBps: number,
  targetBps: number,
): { stop: number; target: number } {
  if (side === "long") {
    return {
      stop: entry * (1 - stopBps / 10_000),
      target: entry * (1 + targetBps / 10_000),
    };
  }
  return {
    stop: entry * (1 + stopBps / 10_000),
    target: entry * (1 - targetBps / 10_000),
  };
}

/** Planning estimate only. Jupiter's quote is the executable price, and only after confirmation. */
export function planningPrice(mark: number, side: Side, slippageBps: number): number {
  const slip = slippageBps / 10_000;
  return side === "long" ? mark * (1 + slip) : mark * (1 - slip);
}
