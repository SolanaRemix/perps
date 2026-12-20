import { assessMarket } from "./strategies.ts";
import {
  closeFeeUsd,
  liquidationDistance,
  liquidationPrice,
  openFeeUsd,
  planningPrice,
  reviewEntry,
  stopsFor,
} from "./risk.ts";
import type { Asset, StrategyId } from "./markets.ts";
import type {
  Assessment,
  BookState,
  ClosedTrade,
  Mark,
  OpenDraft,
  IntentAction,
  Policy,
  Position,
  PriorClose,
  Side,
  TickPlan,
} from "./types.ts";

export type TickInput = {
  now: number;
  policy: Policy;
  candles: Partial<Record<Asset, import("./types.ts").Candle[]>>;
  marks: Partial<Record<Asset, Mark>>;
  book: BookState;
  realizedTodayUsd: number;
  realizedWeekUsd: number;
  consecutiveLosses: number;
  tradesToday: number;
  peakEquityUsd: number;
  recentKeys: string[];
  closesThisAuthorization: PriorClose[];
};

export function unrealizedPnl(position: Position, mark: number): number {
  const dir = position.side === "long" ? 1 : -1;
  const gross = dir * ((mark - position.entryPrice) / position.entryPrice) * position.sizeUsd;
  return gross - closeFeeUsd(position.sizeUsd);
}

export function equityOf(book: BookState, marks: TickInput["marks"]): number {
  let locked = 0;
  let u = 0;
  for (const p of book.positions) {
    locked += p.collateralUsd;
    const mark = marks[p.asset]?.price;
    u += unrealizedPnl(p, mark && mark > 0 ? mark : p.entryPrice);
  }
  return book.cashUsd + locked + u;
}

/** Historical-study accounting. Never used to record a live or displayed fill. */
export function applyStudyActions(
  book: BookState,
  actions: IntentAction[],
  now: number,
  id: () => string = () => crypto.randomUUID(),
): { book: BookState; closed: ClosedTrade[] } {
  let cash = book.cashUsd;
  const positions = book.positions.map((p) => ({ ...p }));
  const closed: ClosedTrade[] = [];
  for (const action of actions) {
    if (action.type === "close") {
      const idx = positions.findIndex((p) => p.id === action.positionId);
      if (idx < 0) continue;
      const p = positions[idx];
      const dir = p.side === "long" ? 1 : -1;
      const gross = dir * ((action.price - p.entryPrice) / p.entryPrice) * p.sizeUsd;
      const fee = closeFeeUsd(p.sizeUsd);
      const proceeds = p.collateralUsd + gross - fee;
      cash += proceeds;
      closed.push({
        positionId: p.id,
        asset: p.asset,
        side: p.side,
        strategy: p.strategy,
        entryPrice: p.entryPrice,
        exitPrice: action.price,
        leverage: p.leverage,
        collateralUsd: p.collateralUsd,
        sizeUsd: p.sizeUsd,
        realizedPnlUsd: gross - fee - p.openFeeUsd,
        feesUsd: p.openFeeUsd + fee,
        openedAt: p.openedAt,
        closedAt: now,
        reason: action.reason,
        idempotencyKey: p.idempotencyKey,
      });
      positions.splice(idx, 1);
    } else {
      const d = action.draft;
      cash -= d.collateralUsd + d.openFeeUsd;
      positions.push({
        id: id(),
        asset: d.asset,
        side: d.side,
        leverage: d.leverage,
        collateralUsd: d.collateralUsd,
        sizeUsd: d.sizeUsd,
        entryPrice: d.entryPrice,
        stopPrice: d.stopPrice,
        targetPrice: d.targetPrice,
        liquidationPrice: d.liquidationPrice,
        strategy: d.strategy,
        openedAt: now,
        deadline: d.deadline,
        openFeeUsd: d.openFeeUsd,
        idempotencyKey: d.idempotencyKey,
      });
    }
  }
  return { book: { cashUsd: cash, positions }, closed };
}

function exitReason(p: Position, mark: number, now: number): string | null {
  if (p.side === "long") {
    if (p.liquidationPrice > 0 && mark <= p.liquidationPrice) return "liquidation";
    if (p.stopPrice > 0 && mark <= p.stopPrice) return "stop";
    if (p.deadline > 0 && now >= p.deadline) return "max_hold";
    if (p.targetPrice > 0 && mark >= p.targetPrice) return "target";
    return null;
  }
  if (p.liquidationPrice > 0 && mark >= p.liquidationPrice) return "liquidation";
  if (p.stopPrice > 0 && mark >= p.stopPrice) return "stop";
  if (p.deadline > 0 && now >= p.deadline) return "max_hold";
  if (p.targetPrice > 0 && mark <= p.targetPrice) return "target";
  return null;
}

const BLOCK_REOPEN = new Set(["stop", "liquidation", "max_hold", "emergency", "flatten", "liq_distance"]);

export function planTick(input: TickInput): TickPlan {
  const notes: string[] = [];
  const actions: IntentAction[] = [];
  const assessments: Array<Assessment & { asset: Asset }> = [];
  const closedAssets = new Map<Asset, string>();

  for (const asset of ["SOL", "ETH", "BTC"] as const) {
    for (const row of assessMarket(input.candles[asset] ?? [])) {
      assessments.push({ ...row, asset });
    }
  }

  for (const position of input.book.positions) {
    const mark = input.marks[position.asset];
    if (!mark?.ok || !(mark.price > 0) || input.now - mark.observedAt > 180_000) {
      notes.push(`${position.asset} mark unavailable. Live position left untouched.`);
      continue;
    }
    const dist = liquidationDistance(mark.price, position.liquidationPrice, position.side);
    if (position.liquidationPrice > 0 && dist * 100 < input.policy.minLiquidationDistancePct) {
      actions.push({
        type: "close",
        positionId: position.id,
        price: mark.price,
        reason: "liq_distance",
      });
      closedAssets.set(position.asset, "liq_distance");
      notes.push(
        `${position.asset} liquidation distance ${(dist * 100).toFixed(2)}% is under the safety floor. Close intent only.`,
      );
      continue;
    }
    const reason = exitReason(position, mark.price, input.now);
    if (!reason) continue;
    if (input.policy.emergency && reason === "target") {
      notes.push(`${position.asset} target ignored during emergency.`);
      continue;
    }
    actions.push({ type: "close", positionId: position.id, price: mark.price, reason });
    closedAssets.set(position.asset, reason);
    notes.push(`${position.asset} ${reason} is a close intent. It is not a fill.`);
  }

  const preview = applyStudyActions(input.book, actions, input.now, () => "preview");
  const realizedToday =
    input.realizedTodayUsd + preview.closed.reduce((s, t) => s + t.realizedPnlUsd, 0);
  const realizedWeek =
    input.realizedWeekUsd + preview.closed.reduce((s, t) => s + t.realizedPnlUsd, 0);
  let streak = input.consecutiveLosses;
  for (const t of preview.closed) streak = t.realizedPnlUsd < 0 ? streak + 1 : 0;
  const equity = equityOf(preview.book, input.marks);
  const peak = Math.max(input.peakEquityUsd, equity);
  const drawdown = peak > 0 ? ((peak - equity) / peak) * 100 : 0;

  let halt: string | null = null;
  if (realizedToday <= -input.policy.dailyLossLimitUsd) halt = "Daily loss limit reached.";
  else if (realizedWeek <= -input.policy.weeklyLossLimitUsd) halt = "Weekly loss limit reached.";
  else if (drawdown >= input.policy.maxDrawdownPct) halt = "Drawdown limit reached.";
  else if (streak >= input.policy.maxConsecutiveLosses) halt = "Consecutive-loss limit reached.";

  const authExp = input.policy.authorizationExpiresAt
    ? Date.parse(input.policy.authorizationExpiresAt)
    : 0;
  if (input.policy.engine === "running" && authExp > 0 && input.now > authExp) {
    halt = halt ?? "Authorization expired.";
  }

  const allowEntries =
    !halt &&
    !input.policy.emergency &&
    input.policy.engine === "running" &&
    (authExp === 0 || input.now <= authExp);

  if (!allowEntries) {
    if (input.policy.emergency) notes.push("Emergency: entries and reopens are blocked.");
    else if (halt) notes.push(halt);
    else notes.push("Engine is not running. Existing live positions are not simulated closed.");
    return { actions, notes, haltReason: halt, assessments };
  }

  const candidates: Array<{ asset: Asset; assessment: Assessment; confidence: number }> = [];
  for (const row of assessments) {
    if (!row.actionable || row.side === "flat") continue;
    if (row.confidence + 1e-9 < input.policy.minConfidence) continue;
    if (!input.policy.markets[row.asset]) continue;
    if (!input.policy.strategies[row.strategy]) continue;
    candidates.push({ asset: row.asset, assessment: row, confidence: row.confidence });
  }
  candidates.sort((a, b) => b.confidence - a.confidence);

  const taken = new Set<Asset>(preview.book.positions.map((p) => p.asset));
  let cash = preview.book.cashUsd;
  let opens = 0;
  const keys = new Set(input.recentKeys);

  for (const candidate of candidates) {
    if (opens >= 1) break;
    if (taken.has(candidate.asset)) continue;
    const side = candidate.assessment.side as Side;
    const prior = [
      ...input.closesThisAuthorization.filter((c) => c.asset === candidate.asset),
      ...(closedAssets.has(candidate.asset)
        ? [
            {
              asset: candidate.asset,
              reason: closedAssets.get(candidate.asset) as string,
              closedAt: input.now,
            },
          ]
        : []),
    ];
    const last = prior.sort((a, b) => b.closedAt - a.closedAt)[0];
    if (last) {
      const age = input.now - last.closedAt;
      const loss = last.reason === "stop" || last.reason === "liquidation" || last.reason === "liq_distance";
      const cooldownMs =
        (loss ? input.policy.cooldownAfterLossMinutes : input.policy.cooldownAfterCloseMinutes) * 60_000;
      if (age >= 0 && age < cooldownMs) {
        notes.push(`${candidate.asset} is inside the ${loss ? "loss" : "close"} cooldown.`);
        continue;
      }
      if (input.policy.reopen === "off") {
        notes.push(`${candidate.asset} reopen is off after ${last.reason}.`);
        continue;
      }
      if (BLOCK_REOPEN.has(last.reason)) {
        notes.push(`${candidate.asset} will not reopen after ${last.reason}.`);
        continue;
      }
    }
    const mark = input.marks[candidate.asset];
    if (!mark) continue;
    const bucket = bucketOf(input.candles[candidate.asset] ?? [], input.now);
    const key = `${candidate.asset}:${candidate.assessment.strategy}:${side}:${bucket}`;
    if (keys.has(key)) {
      notes.push(`Duplicate suppressed ${key}.`);
      continue;
    }
    const leverage = Math.min(
      input.policy.leverageLimit,
      input.policy.advancedLeverageAuthorized && input.policy.highRiskConfirmedAt ? 10 : 3,
    );
    const stopPct = candidate.assessment.stopBps / 10_000;
    const riskBudget = Math.max(10, Math.min(cash * 0.004, input.policy.dailyLossLimitUsd * 0.25));
    let size = riskBudget / Math.max(stopPct, 0.002);
    let collateral = size / leverage;
    const room = Math.min(
      input.policy.collateralLimitUsd - preview.book.positions.reduce((s, p) => s + p.collateralUsd, 0),
      input.policy.maxCollateralPerPositionUsd,
      input.policy.maxTradingCapitalUsd,
    );
    if (collateral > room) {
      collateral = room;
      size = collateral * leverage;
    }
    if (collateral > cash) {
      collateral = Math.max(0, cash - 1);
      size = collateral * leverage;
    }
    const exposure = preview.book.positions
      .filter((p) => p.asset === candidate.asset)
      .reduce((s, p) => s + p.sizeUsd, 0);
    if (exposure + size > input.policy.maxMarketExposureUsd) {
      size = Math.max(0, input.policy.maxMarketExposureUsd - exposure);
      collateral = size / leverage;
    }
    const decision = reviewEntry(
      input.policy,
      {
        asset: candidate.asset,
        side,
        leverage,
        collateralUsd: collateral,
        slippageBps: Math.min(input.policy.maxSlippageBps, 50),
        markPrice: mark.price,
        volume24h: mark.volume24h,
        referencePrice: mark.referencePrice,
        markAgeMs: input.now - mark.observedAt,
        referenceAgeMs: mark.referenceAt == null ? null : input.now - mark.referenceAt,
        markOk: mark.ok,
        authorizedRemainingUsd: cash,
        openPositions: preview.book.positions.length + opens,
        assetExposureUsd: exposure,
        tradesToday: input.tradesToday + opens,
        mode: "autopilot",
        confidence: candidate.confidence,
      },
      preview.book.positions,
    );
    if (!decision.ok) {
      notes.push(`${candidate.asset} ${candidate.assessment.strategy}: ${decision.reasons[0]}`);
      continue;
    }
    const entry = planningPrice(mark.price, side, Math.min(input.policy.maxSlippageBps, 50));
    const { stop, target } = stopsFor(
      entry,
      side,
      candidate.assessment.stopBps,
      candidate.assessment.targetBps,
    );
    const draft: OpenDraft = {
      asset: candidate.asset,
      side,
      leverage,
      collateralUsd: collateral,
      sizeUsd: size,
      entryPrice: entry,
      stopPrice: stop,
      targetPrice: target,
      liquidationPrice: liquidationPrice(entry, leverage, side),
      strategy: candidate.assessment.strategy,
      deadline: input.now + candidate.assessment.maxHoldMinutes * 60_000,
      openFeeUsd: openFeeUsd(size),
      idempotencyKey: key,
      slippageBps: Math.min(input.policy.maxSlippageBps, 50),
    };
    actions.push({ type: "open", draft });
    keys.add(key);
    taken.add(candidate.asset);
    cash -= collateral + draft.openFeeUsd;
    opens += 1;
    const dist = liquidationDistance(entry, draft.liquidationPrice, side);
    notes.push(
      `Risk approved an intent to open ${side} ${candidate.asset} via ${candidate.assessment.strategy} at ${leverage}x. Liq distance ${(dist * 100).toFixed(2)}%. Not a fill.`,
    );
  }

  return { actions, notes, haltReason: null, assessments };
}

function bucketOf(candles: import("./types.ts").Candle[], now: number): number {
  const last = candles.length ? candles[candles.length - 1].openTime : now;
  return Math.floor(last / (4 * 60 * 60 * 1000));
}

export function planManual(input: {
  now: number;
  policy: Policy;
  asset: Asset;
  side: Side;
  leverage: number;
  collateralUsd: number;
  mark: Mark;
  book: BookState;
  tradesToday: number;
  strategy?: StrategyId;
}): { ok: true; draft: OpenDraft } | { ok: false; reasons: string[] } {
  const exposure = input.book.positions
    .filter((p) => p.asset === input.asset)
    .reduce((s, p) => s + p.sizeUsd, 0);
  const slippageBps = Math.min(input.policy.maxSlippageBps, 100);
  const decision = reviewEntry(
    { ...input.policy, engine: "running", haltReason: null },
    {
      asset: input.asset,
      side: input.side,
      leverage: input.leverage,
      collateralUsd: input.collateralUsd,
      slippageBps,
      markPrice: input.mark.price,
      volume24h: input.mark.volume24h,
      referencePrice: input.mark.referencePrice,
      markAgeMs: input.now - input.mark.observedAt,
      referenceAgeMs: input.mark.referenceAt == null ? null : input.now - input.mark.referenceAt,
      markOk: input.mark.ok,
      authorizedRemainingUsd: input.book.cashUsd,
      openPositions: input.book.positions.length,
      assetExposureUsd: exposure,
      tradesToday: input.tradesToday,
      mode: "manual",
    },
    input.book.positions,
  );
  if (!decision.ok) return { ok: false, reasons: decision.reasons };
  const entry = planningPrice(input.mark.price, input.side, slippageBps);
  const { stop, target } = stopsFor(entry, input.side, 80, 160);
  const size = input.collateralUsd * input.leverage;
  return {
    ok: true,
    draft: {
      asset: input.asset,
      side: input.side,
      leverage: input.leverage,
      collateralUsd: input.collateralUsd,
      sizeUsd: size,
      entryPrice: entry,
      stopPrice: stop,
      targetPrice: target,
      liquidationPrice: liquidationPrice(entry, input.leverage, input.side),
      strategy: input.strategy ?? "trend",
      deadline: input.now + 240 * 60_000,
      openFeeUsd: openFeeUsd(size),
      idempotencyKey: `manual:${input.asset}:${input.side}:${input.now}`,
      slippageBps,
    },
  };
}

export function runBacktest(input: {
  candles: import("./types.ts").Candle[];
  asset: Asset;
  strategies: StrategyId[];
  policy: Policy;
}): { trades: number; wins: number; pnl: number; maxDrawdownPct: number } {
  const policy: Policy = {
    ...input.policy,
    engine: "running",
    emergency: false,
    haltReason: null,
    markets: { SOL: false, ETH: false, BTC: false, [input.asset]: true },
    strategies: {
      ...input.policy.strategies,
      trend: input.strategies.includes("trend"),
      ema: input.strategies.includes("ema"),
      rsi: input.strategies.includes("rsi"),
      vwap: input.strategies.includes("vwap"),
      momentum: input.strategies.includes("momentum"),
      volume: input.strategies.includes("volume"),
      volatility: input.strategies.includes("volatility"),
      mtf: input.strategies.includes("mtf"),
      ai: input.strategies.includes("ai"),
    },
    reopen: "conditional",
    authorizationExpiresAt: null,
    highRiskConfirmedAt: input.policy.highRiskConfirmedAt ?? new Date(0).toISOString(),
    advancedLeverageAuthorized: true,
    leverageLimit: Math.min(input.policy.leverageLimit, 3),
    minLiquidationDistancePct: Math.min(input.policy.minLiquidationDistancePct, 8),
    cooldownAfterCloseMinutes: 0,
    cooldownAfterLossMinutes: 0,
  };
  const seed = policy.maxTradingCapitalUsd;
  let book: BookState = { cashUsd: seed, positions: [] };
  let peak = seed;
  let maxDd = 0;
  let streak = 0;
  let trades = 0;
  let wins = 0;
  const keys: string[] = [];
  const closes: PriorClose[] = [];
  for (let i = 70; i < input.candles.length; i += 1) {
    const slice = input.candles.slice(0, i + 1);
    const bar = slice[slice.length - 1];
    const mark: Mark = {
      price: bar.close,
      volume24h: Math.max(policy.minLiquidityUsd, 1_000_000),
      observedAt: bar.openTime,
      referencePrice: bar.close,
      referenceAt: bar.openTime,
      ok: true,
    };
    const plan = planTick({
      now: bar.openTime,
      policy,
      candles: { [input.asset]: slice },
      marks: { [input.asset]: mark },
      book,
      realizedTodayUsd: 0,
      realizedWeekUsd: 0,
      consecutiveLosses: streak,
      tradesToday: 0,
      peakEquityUsd: peak,
      recentKeys: keys,
      closesThisAuthorization: closes,
    });
    if (policy.engine === "stopped") break;
    const applied = applyStudyActions(book, plan.actions, bar.openTime);
    book = applied.book;
    for (const t of applied.closed) {
      trades += 1;
      if (t.realizedPnlUsd >= 0) wins += 1;
      streak = t.realizedPnlUsd < 0 ? streak + 1 : 0;
      closes.push({ asset: t.asset, reason: t.reason, closedAt: t.closedAt });
    }
    for (const a of plan.actions) {
      if (a.type === "open") keys.push(a.draft.idempotencyKey);
    }
    const eq = equityOf(book, { [input.asset]: mark });
    peak = Math.max(peak, eq);
    const dd = peak > 0 ? ((peak - eq) / peak) * 100 : 0;
    if (dd > maxDd) maxDd = dd;
    if (plan.haltReason) policy.engine = "stopped";
  }
  const end = input.candles[input.candles.length - 1];
  const flat = applyStudyActions(
    book,
    book.positions.map((p) => ({
      type: "close" as const,
      positionId: p.id,
      price: end.close,
      reason: "study_end",
    })),
    end.openTime,
  );
  let pnl = 0;
  for (const t of flat.closed) {
    pnl += t.realizedPnlUsd;
    trades += 1;
    if (t.realizedPnlUsd >= 0) wins += 1;
  }
  const openPnl = flat.book.cashUsd - seed;
  void pnl;
  return {
    trades,
    wins,
    pnl: openPnl,
    maxDrawdownPct: maxDd,
  };
}

export { liquidationPrice, liquidationDistance };
