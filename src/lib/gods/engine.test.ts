import assert from "node:assert/strict";
import test from "node:test";
import { applyStudyActions, liquidationPrice, planManual, planTick } from "./engine.ts";
import { classifyExecution, isExecuted, usdFromProvider, assertMainnetUrl, LIVE_BLOCK_LABEL } from "./execution.ts";
import { reviewEntry } from "./risk.ts";
import { DEFAULT_POLICY, type Candle, type Mark, type Policy, type Position } from "./types.ts";

function series(): Candle[] {
  const out: Candle[] = [];
  let price = 100;
  for (let i = 0; i < 100; i += 1) {
    const pullback = i > 78 && i < 90;
    const drift = pullback ? -0.0035 : 0.0022;
    const open = price;
    price = Math.max(1, price * (1 + drift));
    out.push({
      openTime: 1_700_000_000_000 + i * 900_000,
      open,
      high: Math.max(open, price) * 1.001,
      low: Math.min(open, price) * 0.999,
      close: price,
      volume: 8_000,
    });
  }
  return out;
}

function mark(price: number, now: number, patch: Partial<Mark> = {}): Mark {
  return {
    price,
    volume24h: 8_000_000,
    observedAt: now,
    referencePrice: price,
    referenceAt: now,
    ok: true,
    ...patch,
  };
}

function policy(patch: Partial<Policy> = {}): Policy {
  return {
    ...DEFAULT_POLICY,
    ...patch,
    engine: patch.engine ?? "running",
    strategies: { ...DEFAULT_POLICY.strategies, trend: true, ...patch.strategies },
    markets: { ...DEFAULT_POLICY.markets, SOL: true, ...patch.markets },
    authorizationExpiresAt:
      patch.authorizationExpiresAt === undefined
        ? "2099-01-01T00:00:00.000Z"
        : patch.authorizationExpiresAt,
  };
}

function input(over: Partial<Parameters<typeof planTick>[0]> = {}) {
  const candles = series();
  const now = candles[candles.length - 1].openTime + 60_000;
  const price = candles[candles.length - 1].close;
  return {
    now,
    policy: policy(),
    candles: { SOL: candles },
    marks: { SOL: mark(price, now) },
    book: { cashUsd: 10_000, positions: [] as Position[] },
    realizedTodayUsd: 0,
    realizedWeekUsd: 0,
    consecutiveLosses: 0,
    tradesToday: 0,
    peakEquityUsd: 10_000,
    recentKeys: [],
    closesThisAuthorization: [],
    ...over,
  };
}

test("liquidation price matches the published maintenance model", () => {
  const liq = liquidationPrice(100, 10, "long");
  assert.ok(Math.abs(liq - 90.26) < 0.001);
  const far = liquidationPrice(100, 250, "long");
  assert.ok(far > 99 && far < 100);
});

test("autopilot approves one intent on a qualified trend and does not call it executed", () => {
  const plan = planTick(input());
  const opens = plan.actions.filter((a) => a.type === "open");
  assert.equal(opens.length, 1, plan.notes.join(" | "));
  const open = opens[0];
  if (open.type !== "open") return;
  assert.equal(open.draft.leverage, 2);
  assert.equal(open.draft.asset, "SOL");
  assert.match(plan.notes.join(" "), /Not a fill/);
  const status = classifyExecution({
    riskApproved: true,
    hasSignedTransaction: false,
    signature: null,
    chainConfirmed: false,
    chainError: false,
    reconciled: false,
  });
  assert.equal(status, "BLOCKED");
  assert.equal(isExecuted(status), false);
  assert.match(LIVE_BLOCK_LABEL, /LIVE EXECUTION UNAVAILABLE/);
});

test("a second tick with the same key does not duplicate", () => {
  const first = planTick(input());
  const open = first.actions.find((a) => a.type === "open");
  assert.ok(open && open.type === "open");
  const second = planTick(
    input({
      recentKeys: [open.draft.idempotencyKey],
      book: applyStudyActions({ cashUsd: 10_000, positions: [] }, first.actions, Date.now()).book,
    }),
  );
  assert.equal(second.actions.filter((a) => a.type === "open").length, 0);
});

test("emergency blocks entries and reopening", () => {
  const plan = planTick(input({ policy: policy({ emergency: true, engine: "stopped" }) }));
  assert.equal(plan.actions.filter((a) => a.type === "open").length, 0);
  assert.match(plan.notes.join(" "), /Emergency/);
});

test("daily loss halts and does not open", () => {
  const plan = planTick(input({ realizedTodayUsd: -250 }));
  assert.equal(plan.haltReason, "Daily loss limit reached.");
  assert.equal(plan.actions.some((a) => a.type === "open"), false);
});

test("stale or disagreeing marks block entries", () => {
  const base = input();
  const stale = planTick(
    input({
      marks: { SOL: mark(base.marks.SOL!.price, base.now - 90_000) },
    }),
  );
  assert.equal(stale.actions.some((a) => a.type === "open"), false);
  const diverge = planTick(
    input({
      marks: {
        SOL: mark(base.marks.SOL!.price, base.now, {
          referencePrice: base.marks.SOL!.price * 1.05,
        }),
      },
    }),
  );
  assert.equal(diverge.actions.some((a) => a.type === "open"), false);
});

test("stop plans a close intent and reopen-off refuses a new one", () => {
  const base = input();
  const price = base.marks.SOL!.price;
  const position: Position = {
    id: "p1",
    asset: "SOL",
    side: "long",
    leverage: 2,
    collateralUsd: 100,
    sizeUsd: 200,
    entryPrice: price * 1.02,
    stopPrice: price * 1.005,
    targetPrice: price * 1.2,
    liquidationPrice: price * 0.4,
    strategy: "trend",
    openedAt: base.now - 60_000,
    deadline: base.now + 3_600_000,
    openFeeUsd: 0.12,
    idempotencyKey: "old",
  };
  const plan = planTick(
    input({
      book: { cashUsd: 9_000, positions: [position] },
      policy: policy({ reopen: "off" }),
    }),
  );
  assert.ok(plan.actions.some((a) => a.type === "close" && a.reason === "stop"));
  assert.equal(plan.actions.some((a) => a.type === "open"), false);
});

test("conditional reopen is allowed after a target, not after a stop", () => {
  const afterTarget = planTick(
    input({
      policy: policy({ reopen: "conditional" }),
      closesThisAuthorization: [{ asset: "SOL", reason: "target", closedAt: Date.now() }],
    }),
  );
  const afterStop = planTick(
    input({
      policy: policy({ reopen: "conditional" }),
      closesThisAuthorization: [{ asset: "SOL", reason: "stop", closedAt: Date.now() }],
    }),
  );
  assert.equal(afterTarget.actions.some((a) => a.type === "open"), true, afterTarget.notes.join(" | "));
  assert.equal(afterStop.actions.some((a) => a.type === "open"), false);
});

test("250x manual intent is refused until the high-risk phrase is on file and distance is allowed", () => {
  const base = input();
  const denied = planManual({
    now: base.now,
    policy: policy({ leverageLimit: 2 }),
    asset: "SOL",
    side: "long",
    leverage: 250,
    collateralUsd: 20,
    mark: base.marks.SOL!,
    book: base.book,
    tradesToday: 0,
  });
  assert.equal(denied.ok, false);
  const allowed = planManual({
    now: base.now,
    policy: policy({
      leverageLimit: 10,
      advancedLeverageAuthorized: true,
      highRiskConfirmedAt: "2026-01-01T00:00:00.000Z",
      maxMarketExposureUsd: 100_000,
      maxTradingCapitalUsd: 100_000,
      maxCollateralPerPositionUsd: 100,
      collateralLimitUsd: 100_000,
      minLiquidationDistancePct: 0.1,
    }),
    asset: "SOL",
    side: "long",
    leverage: 250,
    collateralUsd: 20,
    mark: base.marks.SOL!,
    book: { cashUsd: 100_000, positions: [] },
    tradesToday: 0,
  });
  assert.equal(allowed.ok, true, !allowed.ok ? allowed.reasons.join(" | ") : "");
});

test("authorized capital is a hard limit", () => {
  const decision = reviewEntry(
    policy(),
    {
      asset: "SOL",
      side: "long",
      leverage: 2,
      collateralUsd: 400,
      slippageBps: 10,
      markPrice: 100,
      volume24h: 5_000_000,
      referencePrice: 100,
      markAgeMs: 1_000,
      referenceAgeMs: 1_000,
      markOk: true,
      authorizedRemainingUsd: 100,
      openPositions: 0,
      assetExposureUsd: 0,
      tradesToday: 0,
      mode: "manual",
    },
    [],
  );
  assert.equal(decision.ok, false);
  assert.match(decision.reasons.join(" "), /authorized trading capital/);
});

test("a quote or signature without reconciliation is not executed", () => {
  assert.equal(
    isExecuted(
      classifyExecution({
        riskApproved: true,
        hasSignedTransaction: true,
        signature: null,
        chainConfirmed: false,
        chainError: false,
        reconciled: false,
      }),
    ),
    false,
  );
  assert.equal(
    classifyExecution({
      riskApproved: true,
      hasSignedTransaction: true,
      signature: "5".repeat(88),
      chainConfirmed: true,
      chainError: false,
      reconciled: false,
    }),
    "CONFIRMED_UNRECONCILED",
  );
  assert.equal(
    classifyExecution({
      riskApproved: true,
      hasSignedTransaction: true,
      signature: "5".repeat(88),
      chainConfirmed: true,
      chainError: false,
      reconciled: true,
    }),
    "EXECUTED",
  );
});

test("devnet endpoints are rejected", () => {
  assert.throws(() => assertMainnetUrl("https://api.devnet.solana.com", "rpc"), /Devnet/);
  assert.throws(() => assertMainnetUrl("http://perps-api.jup.ag/v2/market-stats", "perps"), /https/);
  assert.equal(
    assertMainnetUrl("https://perps-api.jup.ag/v2/market-stats", "perps").includes("perps-api.jup.ag"),
    true,
  );
});

test("raw Jupiter USD integers use 6 decimals and human prices do not", () => {
  assert.equal(usdFromProvider("100000000", "raw6"), 100);
  assert.equal(usdFromProvider("60.30", "human"), 60.3);
});

test("study accounting is not a live status", () => {
  const applied = applyStudyActions(
    { cashUsd: 1_000, positions: [] },
    [
      {
        type: "open",
        draft: {
          asset: "SOL",
          side: "long",
          leverage: 2,
          collateralUsd: 100,
          sizeUsd: 200,
          entryPrice: 100,
          stopPrice: 99,
          targetPrice: 102,
          liquidationPrice: 50,
          strategy: "trend",
          deadline: 9,
          openFeeUsd: 0.12,
          idempotencyKey: "k",
          slippageBps: 4,
        },
      },
    ],
    1,
    () => "pos",
  );
  assert.ok(Math.abs(applied.book.cashUsd - 899.88) < 1e-9);
  assert.equal(isExecuted("BLOCKED"), false);
});
