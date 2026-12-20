import { atr, ema, resampleTail, rsi, sma, vwap } from "./indicators.ts";
import { STRATEGY_VERSION, type Asset, type StrategyId } from "./markets.ts";
import type { Assessment, Candle, Side } from "./types.ts";

export const STRATEGY_CATALOG: readonly {
  id: StrategyId;
  name: string;
  summary: string;
}[] = [
  {
    id: "trend",
    name: "Trend Following",
    summary: "With the EMA50 regime when RSI is not stretched.",
  },
  {
    id: "ema",
    name: "EMA Crossover",
    summary: "EMA20 crossing EMA50 on the latest 15m bar.",
  },
  {
    id: "rsi",
    name: "RSI Confirmation",
    summary: "RSI leaving an extreme in the direction of EMA50.",
  },
  {
    id: "vwap",
    name: "VWAP Reversion",
    summary: "Fade a stretch from session VWAP only in a quiet regime.",
  },
  {
    id: "momentum",
    name: "Momentum Breakout",
    summary: "Eight-bar return with participation.",
  },
  {
    id: "volume",
    name: "Volume Expansion",
    summary: "Volume spike that agrees with the higher-timeframe side.",
  },
  {
    id: "volatility",
    name: "Volatility Breakout",
    summary: "Close through the prior 20-bar range.",
  },
  {
    id: "mtf",
    name: "Multi-Timeframe",
    summary: "15m and 1h EMA stacks must agree.",
  },
  {
    id: "ai",
    name: "AI Ensemble",
    summary: "Deterministic agreement score. It cannot take a text command.",
  },
];

const NEED = "Need 60 closed 15m bars from the reference feed.";

function pack(
  strategy: StrategyId,
  side: Side | "flat",
  actionable: boolean,
  confidence: number,
  reason: string,
  regime: string,
  stopBps = 80,
  targetBps = 160,
  maxHoldMinutes = 240,
): Assessment {
  return {
    strategy,
    version: STRATEGY_VERSION,
    side,
    actionable,
    confidence,
    reason,
    stopBps,
    targetBps,
    maxHoldMinutes,
    regime,
  };
}

function flat(strategy: StrategyId, reason: string): Assessment {
  return pack(strategy, "flat", false, 0, reason, "insufficient");
}

export function assessMarket(candles: Candle[]): Assessment[] {
  const directional = [
    trend(candles),
    emaCross(candles),
    rsiConfirm(candles),
    vwapRevert(candles),
    momentum(candles),
    volumeExp(candles),
    volBreak(candles),
    multiTf(candles),
  ];
  return [...directional, ensemble(directional)];
}

function closesOf(candles: Candle[]): number[] {
  return candles.map((c) => c.close);
}

function trend(candles: Candle[]): Assessment {
  const closes = closesOf(candles);
  const e20 = ema(closes, 20);
  const e50 = ema(closes, 50);
  const r = rsi(closes, 14);
  if (e20 == null || e50 == null || r == null) return flat("trend", NEED);
  const last = closes[closes.length - 1];
  if (last > e50 && e20 > e50 && r >= 48 && r <= 72) {
    return pack(
      "trend",
      "long",
      true,
      0.66,
      `Close above EMA50, EMA20 above EMA50, RSI ${r.toFixed(1)}.`,
      "uptrend",
    );
  }
  if (last < e50 && e20 < e50 && r <= 52 && r >= 28) {
    return pack(
      "trend",
      "short",
      true,
      0.66,
      `Close below EMA50, EMA20 below EMA50, RSI ${r.toFixed(1)}.`,
      "downtrend",
    );
  }
  const side: Side = e20 >= e50 ? "long" : "short";
  return pack(
    "trend",
    side,
    false,
    0.35,
    "Regime is visible but the RSI entry filter is not met.",
    side === "long" ? "uptrend" : "downtrend",
  );
}

function emaCross(candles: Candle[]): Assessment {
  if (candles.length < 61) return flat("ema", NEED);
  const closes = closesOf(candles);
  const prev = closes.slice(0, -1);
  const a20 = ema(prev, 20);
  const a50 = ema(prev, 50);
  const b20 = ema(closes, 20);
  const b50 = ema(closes, 50);
  if (a20 == null || a50 == null || b20 == null || b50 == null) return flat("ema", NEED);
  const before = a20 - a50;
  const after = b20 - b50;
  if (before <= 0 && after > 0) {
    return pack("ema", "long", true, 0.7, "EMA20 crossed above EMA50 on this bar.", "cross-up");
  }
  if (before >= 0 && after < 0) {
    return pack("ema", "short", true, 0.7, "EMA20 crossed below EMA50 on this bar.", "cross-down");
  }
  return pack(
    "ema",
    after >= 0 ? "long" : "short",
    false,
    0.3,
    "No EMA cross on the latest bar.",
    after >= 0 ? "uptrend" : "downtrend",
  );
}

function rsiConfirm(candles: Candle[]): Assessment {
  if (candles.length < 61) return flat("rsi", NEED);
  const closes = closesOf(candles);
  const prev = rsi(closes.slice(0, -1), 14);
  const now = rsi(closes, 14);
  const e50 = ema(closes, 50);
  if (prev == null || now == null || e50 == null) return flat("rsi", NEED);
  const last = closes[closes.length - 1];
  if (prev < 35 && now >= 35 && last > e50) {
    return pack(
      "rsi",
      "long",
      true,
      0.64,
      `RSI reclaimed 35 (${now.toFixed(1)}) with price above EMA50.`,
      "uptrend",
    );
  }
  if (prev > 65 && now <= 65 && last < e50) {
    return pack(
      "rsi",
      "short",
      true,
      0.64,
      `RSI lost 65 (${now.toFixed(1)}) with price below EMA50.`,
      "downtrend",
    );
  }
  return pack("rsi", "flat", false, 0.25, `RSI ${now.toFixed(1)} has no confirmation cross.`, "range");
}

function vwapRevert(candles: Candle[]): Assessment {
  const v = vwap(candles, 20);
  const closes = closesOf(candles);
  const r = rsi(closes, 14);
  const e50 = ema(closes, 50);
  if (v == null || r == null || e50 == null) return flat("vwap", NEED);
  const last = closes[closes.length - 1];
  const stretched = Math.abs(last - e50) / e50;
  if (stretched > 0.03) {
    return pack(
      "vwap",
      "flat",
      false,
      0.2,
      "Trend is too strong to fade VWAP.",
      "trend-skip",
    );
  }
  if (last > v * 1.008 && r >= 68) {
    return pack(
      "vwap",
      "short",
      true,
      0.58,
      "Price is stretched above VWAP with RSI elevated.",
      "mean-revert",
      60,
      90,
      120,
    );
  }
  if (last < v * 0.992 && r <= 32) {
    return pack(
      "vwap",
      "long",
      true,
      0.58,
      "Price is stretched below VWAP with RSI depressed.",
      "mean-revert",
      60,
      90,
      120,
    );
  }
  return pack("vwap", "flat", false, 0.22, "Price is inside the VWAP band.", "balance");
}

function momentum(candles: Candle[]): Assessment {
  if (candles.length < 60) return flat("momentum", NEED);
  const closes = closesOf(candles);
  const last = closes[closes.length - 1];
  const back = closes[closes.length - 9];
  const ret = (last - back) / back;
  const vol = sma(candles.map((c) => c.volume), 20);
  const hot = vol != null && candles[candles.length - 1].volume > vol;
  if (!hot) {
    return pack("momentum", "flat", false, 0.2, "No volume participation on the latest bar.", "quiet");
  }
  if (ret >= 0.012) {
    return pack(
      "momentum",
      "long",
      true,
      0.62,
      `Eight-bar return ${(ret * 100).toFixed(2)}% with volume above average.`,
      "breakout",
      100,
      200,
      180,
    );
  }
  if (ret <= -0.012) {
    return pack(
      "momentum",
      "short",
      true,
      0.62,
      `Eight-bar return ${(ret * 100).toFixed(2)}% with volume above average.`,
      "breakdown",
      100,
      200,
      180,
    );
  }
  return pack("momentum", "flat", false, 0.24, "Eight-bar return is inside the band.", "chop");
}

function volumeExp(candles: Candle[]): Assessment {
  if (candles.length < 60) return flat("volume", NEED);
  const closes = closesOf(candles);
  const e50 = ema(closes, 50);
  const avg = sma(candles.map((c) => c.volume), 20);
  if (e50 == null || avg == null) return flat("volume", NEED);
  const bar = candles[candles.length - 1];
  const spike = bar.volume > avg * 1.8;
  if (!spike) {
    return pack("volume", "flat", false, 0.2, "Volume is not 1.8× its 20-bar average.", "quiet");
  }
  const up = bar.close >= bar.open && bar.close > e50;
  const down = bar.close < bar.open && bar.close < e50;
  if (up) {
    return pack("volume", "long", true, 0.6, "Volume expansion agrees with the uptrend.", "uptrend");
  }
  if (down) {
    return pack("volume", "short", true, 0.6, "Volume expansion agrees with the downtrend.", "downtrend");
  }
  return pack(
    "volume",
    "flat",
    false,
    0.28,
    "Volume expanded against the EMA50 side. Not taken.",
    "conflict",
  );
}

function volBreak(candles: Candle[]): Assessment {
  if (candles.length < 61) return flat("volatility", NEED);
  const prior = candles.slice(-21, -1);
  let hi = prior[0].high;
  let lo = prior[0].low;
  for (const c of prior) {
    if (c.high > hi) hi = c.high;
    if (c.low < lo) lo = c.low;
  }
  const last = candles[candles.length - 1].close;
  const range = atr(candles, 14);
  if (range == null) return flat("volatility", NEED);
  if (last > hi) {
    return pack(
      "volatility",
      "long",
      true,
      0.63,
      "Close broke the prior 20-bar high.",
      "breakout",
      120,
      240,
      180,
    );
  }
  if (last < lo) {
    return pack(
      "volatility",
      "short",
      true,
      0.63,
      "Close broke the prior 20-bar low.",
      "breakdown",
      120,
      240,
      180,
    );
  }
  return pack("volatility", "flat", false, 0.22, "Close is inside the prior 20-bar range.", "range");
}

function multiTf(candles: Candle[]): Assessment {
  const hourly = resampleTail(candles, 4);
  const c15 = closesOf(candles);
  const c1h = hourly.map((c) => c.close);
  const e20 = ema(c15, 20);
  const e50 = ema(c15, 50);
  const h20 = ema(c1h, 8);
  const h50 = ema(c1h, 20);
  if (e20 == null || e50 == null || h20 == null || h50 == null) {
    return flat("mtf", "Need enough 15m history to build a 1h stack.");
  }
  const last = c15[c15.length - 1];
  if (e20 > e50 && h20 > h50 && last > e20) {
    return pack(
      "mtf",
      "long",
      true,
      0.74,
      "15m and 1h EMA stacks agree up, and price is above EMA20.",
      "aligned-up",
    );
  }
  if (e20 < e50 && h20 < h50 && last < e20) {
    return pack(
      "mtf",
      "short",
      true,
      0.74,
      "15m and 1h EMA stacks agree down, and price is below EMA20.",
      "aligned-down",
    );
  }
  return pack("mtf", "flat", false, 0.3, "Timeframes disagree or price is not extended.", "mixed");
}

function ensemble(rows: Assessment[]): Assessment {
  const known = rows.filter((r) => r.regime !== "insufficient");
  if (known.length < 5) {
    return flat("ai", "Ensemble refused: too many strategies are missing data.");
  }
  const bull = known.filter((r) => r.side === "long" && (r.actionable || r.confidence >= 0.35));
  const bear = known.filter((r) => r.side === "short" && (r.actionable || r.confidence >= 0.35));
  const bullAct = known.filter((r) => r.side === "long" && r.actionable).length;
  const bearAct = known.filter((r) => r.side === "short" && r.actionable).length;
  if (bullAct >= 3 && bearAct === 0) {
    return pack(
      "ai",
      "long",
      true,
      Math.min(0.85, bullAct / known.length + 0.35),
      `Ensemble long: ${bullAct} actionable longs, no actionable short.`,
      "ensemble",
    );
  }
  if (bearAct >= 3 && bullAct === 0) {
    return pack(
      "ai",
      "short",
      true,
      Math.min(0.85, bearAct / known.length + 0.35),
      `Ensemble short: ${bearAct} actionable shorts, no actionable long.`,
      "ensemble",
    );
  }
  return pack(
    "ai",
    "flat",
    false,
    0.3,
    `No quorum. Bullish inputs ${bull.length}, bearish inputs ${bear.length}.`,
    "ensemble",
  );
}

export function strategyName(id: StrategyId): string {
  return STRATEGY_CATALOG.find((s) => s.id === id)?.name ?? id;
}

export function assetLabel(_asset: Asset): string {
  return _asset;
}
