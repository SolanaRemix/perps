// node_modules/.nitro/vite/services/ssr/assets/types-CuwfhZyN.js
function ema(values, period) {
	if (values.length < period || period < 1) return null;
	const k = 2 / (period + 1);
	let prev = 0;
	for (let i = 0; i < period; i += 1) prev += values[i];
	prev /= period;
	for (let i = period; i < values.length; i += 1) prev = values[i] * k + prev * (1 - k);
	return prev;
}
function rsi(values, period = 14) {
	if (values.length < period + 1) return null;
	let gains = 0;
	let losses = 0;
	for (let i = 1; i <= period; i += 1) {
		const d = values[i] - values[i - 1];
		if (d >= 0) gains += d;
		else losses -= d;
	}
	let avgG = gains / period;
	let avgL = losses / period;
	for (let i = period + 1; i < values.length; i += 1) {
		const d = values[i] - values[i - 1];
		const g = d > 0 ? d : 0;
		const l = d < 0 ? -d : 0;
		avgG = (avgG * (period - 1) + g) / period;
		avgL = (avgL * (period - 1) + l) / period;
	}
	if (avgL === 0) return 100;
	return 100 - 100 / (1 + avgG / avgL);
}
function sma(values, period) {
	if (values.length < period) return null;
	let s = 0;
	for (let i = values.length - period; i < values.length; i += 1) s += values[i];
	return s / period;
}
function vwap(candles, lookback = 20) {
	if (candles.length < lookback) return null;
	const slice = candles.slice(-lookback);
	let pv = 0;
	let vol = 0;
	for (const c of slice) {
		const typical = (c.high + c.low + c.close) / 3;
		pv += typical * c.volume;
		vol += c.volume;
	}
	if (vol <= 0) return null;
	return pv / vol;
}
function atr(candles, period = 14) {
	if (candles.length < period + 1) return null;
	const trs = [];
	for (let i = 1; i < candles.length; i += 1) {
		const c = candles[i];
		const prev = candles[i - 1].close;
		trs.push(Math.max(c.high - c.low, Math.abs(c.high - prev), Math.abs(c.low - prev)));
	}
	if (trs.length < period) return null;
	let prev = 0;
	for (let i = 0; i < period; i += 1) prev += trs[i];
	prev /= period;
	for (let i = period; i < trs.length; i += 1) prev = (prev * (period - 1) + trs[i]) / period;
	return prev;
}
/** Group candles from the tail so the last bucket is complete. */
function resampleTail(candles, factor) {
	if (factor < 2) return candles;
	const rem = candles.length % factor;
	const start = rem === 0 ? 0 : rem;
	const out = [];
	for (let i = start; i + factor <= candles.length; i += factor) {
		const slice = candles.slice(i, i + factor);
		let high = slice[0].high;
		let low = slice[0].low;
		let volume = 0;
		for (const c of slice) {
			if (c.high > high) high = c.high;
			if (c.low < low) low = c.low;
			volume += c.volume;
		}
		out.push({
			openTime: slice[0].openTime,
			open: slice[0].open,
			high,
			low,
			close: slice[slice.length - 1].close,
			volume
		});
	}
	return out;
}
/**
* Official JLP range is 1.1x–250x on SOL, ETH, and wBTC.
* Source: Jupiter docs, Positions & Collateral (docs.jup.ag), retrieved with the
* perps-api v2 market-stats contract. Not applied to Beta markets.
*/
var MIN_LEVERAGE = 1.1;
var LEVERAGE_SOURCE = "Jupiter JLP docs: 1.1x–250x on SOL, ETH, wBTC. Beta markets are excluded.";
var ASSETS = [
	"SOL",
	"ETH",
	"BTC"
];
var MARKETS = [
	{
		asset: "SOL",
		mint: "So11111111111111111111111111111111111111112",
		binanceSymbol: "SOLUSDT",
		coinbaseProduct: "SOL-USD",
		maxLeverage: 250,
		minLeverage: MIN_LEVERAGE
	},
	{
		asset: "ETH",
		mint: "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs",
		binanceSymbol: "ETHUSDT",
		coinbaseProduct: "ETH-USD",
		maxLeverage: 250,
		minLeverage: MIN_LEVERAGE
	},
	{
		asset: "BTC",
		mint: "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh",
		binanceSymbol: "BTCUSDT",
		coinbaseProduct: "BTC-USD",
		maxLeverage: 250,
		minLeverage: MIN_LEVERAGE
	}
];
function marketOf(asset) {
	const found = MARKETS.find((m) => m.asset === asset);
	if (!found) throw new Error(`Unknown market ${asset}`);
	return found;
}
var PERPS_API = "https://perps-api.jup.ag/v2";
var STRATEGY_VERSION = "1.0.0";
var STRATEGY_CATALOG = [
	{
		id: "trend",
		name: "Trend Following",
		summary: "With the EMA50 regime when RSI is not stretched."
	},
	{
		id: "ema",
		name: "EMA Crossover",
		summary: "EMA20 crossing EMA50 on the latest 15m bar."
	},
	{
		id: "rsi",
		name: "RSI Confirmation",
		summary: "RSI leaving an extreme in the direction of EMA50."
	},
	{
		id: "vwap",
		name: "VWAP Reversion",
		summary: "Fade a stretch from session VWAP only in a quiet regime."
	},
	{
		id: "momentum",
		name: "Momentum Breakout",
		summary: "Eight-bar return with participation."
	},
	{
		id: "volume",
		name: "Volume Expansion",
		summary: "Volume spike that agrees with the higher-timeframe side."
	},
	{
		id: "volatility",
		name: "Volatility Breakout",
		summary: "Close through the prior 20-bar range."
	},
	{
		id: "mtf",
		name: "Multi-Timeframe",
		summary: "15m and 1h EMA stacks must agree."
	},
	{
		id: "ai",
		name: "AI Ensemble",
		summary: "Deterministic agreement score. It cannot take a text command."
	}
];
var NEED = "Need 60 closed 15m bars from the reference feed.";
function pack(strategy, side, actionable, confidence, reason, regime, stopBps = 80, targetBps = 160, maxHoldMinutes = 240) {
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
		regime
	};
}
function flat(strategy, reason) {
	return pack(strategy, "flat", false, 0, reason, "insufficient");
}
function assessMarket(candles) {
	const directional = [
		trend(candles),
		emaCross(candles),
		rsiConfirm(candles),
		vwapRevert(candles),
		momentum(candles),
		volumeExp(candles),
		volBreak(candles),
		multiTf(candles)
	];
	return [...directional, ensemble(directional)];
}
function closesOf(candles) {
	return candles.map((c) => c.close);
}
function trend(candles) {
	const closes = closesOf(candles);
	const e20 = ema(closes, 20);
	const e50 = ema(closes, 50);
	const r = rsi(closes, 14);
	if (e20 == null || e50 == null || r == null) return flat("trend", NEED);
	const last = closes[closes.length - 1];
	if (last > e50 && e20 > e50 && r >= 48 && r <= 72) return pack("trend", "long", true, .66, `Close above EMA50, EMA20 above EMA50, RSI ${r.toFixed(1)}.`, "uptrend");
	if (last < e50 && e20 < e50 && r <= 52 && r >= 28) return pack("trend", "short", true, .66, `Close below EMA50, EMA20 below EMA50, RSI ${r.toFixed(1)}.`, "downtrend");
	const side = e20 >= e50 ? "long" : "short";
	return pack("trend", side, false, .35, "Regime is visible but the RSI entry filter is not met.", side === "long" ? "uptrend" : "downtrend");
}
function emaCross(candles) {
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
	if (before <= 0 && after > 0) return pack("ema", "long", true, .7, "EMA20 crossed above EMA50 on this bar.", "cross-up");
	if (before >= 0 && after < 0) return pack("ema", "short", true, .7, "EMA20 crossed below EMA50 on this bar.", "cross-down");
	return pack("ema", after >= 0 ? "long" : "short", false, .3, "No EMA cross on the latest bar.", after >= 0 ? "uptrend" : "downtrend");
}
function rsiConfirm(candles) {
	if (candles.length < 61) return flat("rsi", NEED);
	const closes = closesOf(candles);
	const prev = rsi(closes.slice(0, -1), 14);
	const now = rsi(closes, 14);
	const e50 = ema(closes, 50);
	if (prev == null || now == null || e50 == null) return flat("rsi", NEED);
	const last = closes[closes.length - 1];
	if (prev < 35 && now >= 35 && last > e50) return pack("rsi", "long", true, .64, `RSI reclaimed 35 (${now.toFixed(1)}) with price above EMA50.`, "uptrend");
	if (prev > 65 && now <= 65 && last < e50) return pack("rsi", "short", true, .64, `RSI lost 65 (${now.toFixed(1)}) with price below EMA50.`, "downtrend");
	return pack("rsi", "flat", false, .25, `RSI ${now.toFixed(1)} has no confirmation cross.`, "range");
}
function vwapRevert(candles) {
	const v = vwap(candles, 20);
	const closes = closesOf(candles);
	const r = rsi(closes, 14);
	const e50 = ema(closes, 50);
	if (v == null || r == null || e50 == null) return flat("vwap", NEED);
	const last = closes[closes.length - 1];
	if (Math.abs(last - e50) / e50 > .03) return pack("vwap", "flat", false, .2, "Trend is too strong to fade VWAP.", "trend-skip");
	if (last > v * 1.008 && r >= 68) return pack("vwap", "short", true, .58, "Price is stretched above VWAP with RSI elevated.", "mean-revert", 60, 90, 120);
	if (last < v * .992 && r <= 32) return pack("vwap", "long", true, .58, "Price is stretched below VWAP with RSI depressed.", "mean-revert", 60, 90, 120);
	return pack("vwap", "flat", false, .22, "Price is inside the VWAP band.", "balance");
}
function momentum(candles) {
	if (candles.length < 60) return flat("momentum", NEED);
	const closes = closesOf(candles);
	const last = closes[closes.length - 1];
	const back = closes[closes.length - 9];
	const ret = (last - back) / back;
	const vol = sma(candles.map((c) => c.volume), 20);
	if (!(vol != null && candles[candles.length - 1].volume > vol)) return pack("momentum", "flat", false, .2, "No volume participation on the latest bar.", "quiet");
	if (ret >= .012) return pack("momentum", "long", true, .62, `Eight-bar return ${(ret * 100).toFixed(2)}% with volume above average.`, "breakout", 100, 200, 180);
	if (ret <= -.012) return pack("momentum", "short", true, .62, `Eight-bar return ${(ret * 100).toFixed(2)}% with volume above average.`, "breakdown", 100, 200, 180);
	return pack("momentum", "flat", false, .24, "Eight-bar return is inside the band.", "chop");
}
function volumeExp(candles) {
	if (candles.length < 60) return flat("volume", NEED);
	const e50 = ema(closesOf(candles), 50);
	const avg = sma(candles.map((c) => c.volume), 20);
	if (e50 == null || avg == null) return flat("volume", NEED);
	const bar = candles[candles.length - 1];
	if (!(bar.volume > avg * 1.8)) return pack("volume", "flat", false, .2, "Volume is not 1.8× its 20-bar average.", "quiet");
	const up = bar.close >= bar.open && bar.close > e50;
	const down = bar.close < bar.open && bar.close < e50;
	if (up) return pack("volume", "long", true, .6, "Volume expansion agrees with the uptrend.", "uptrend");
	if (down) return pack("volume", "short", true, .6, "Volume expansion agrees with the downtrend.", "downtrend");
	return pack("volume", "flat", false, .28, "Volume expanded against the EMA50 side. Not taken.", "conflict");
}
function volBreak(candles) {
	if (candles.length < 61) return flat("volatility", NEED);
	const prior = candles.slice(-21, -1);
	let hi = prior[0].high;
	let lo = prior[0].low;
	for (const c of prior) {
		if (c.high > hi) hi = c.high;
		if (c.low < lo) lo = c.low;
	}
	const last = candles[candles.length - 1].close;
	if (atr(candles, 14) == null) return flat("volatility", NEED);
	if (last > hi) return pack("volatility", "long", true, .63, "Close broke the prior 20-bar high.", "breakout", 120, 240, 180);
	if (last < lo) return pack("volatility", "short", true, .63, "Close broke the prior 20-bar low.", "breakdown", 120, 240, 180);
	return pack("volatility", "flat", false, .22, "Close is inside the prior 20-bar range.", "range");
}
function multiTf(candles) {
	const hourly = resampleTail(candles, 4);
	const c15 = closesOf(candles);
	const c1h = hourly.map((c) => c.close);
	const e20 = ema(c15, 20);
	const e50 = ema(c15, 50);
	const h20 = ema(c1h, 8);
	const h50 = ema(c1h, 20);
	if (e20 == null || e50 == null || h20 == null || h50 == null) return flat("mtf", "Need enough 15m history to build a 1h stack.");
	const last = c15[c15.length - 1];
	if (e20 > e50 && h20 > h50 && last > e20) return pack("mtf", "long", true, .74, "15m and 1h EMA stacks agree up, and price is above EMA20.", "aligned-up");
	if (e20 < e50 && h20 < h50 && last < e20) return pack("mtf", "short", true, .74, "15m and 1h EMA stacks agree down, and price is below EMA20.", "aligned-down");
	return pack("mtf", "flat", false, .3, "Timeframes disagree or price is not extended.", "mixed");
}
function ensemble(rows) {
	const known = rows.filter((r) => r.regime !== "insufficient");
	if (known.length < 5) return flat("ai", "Ensemble refused: too many strategies are missing data.");
	const bull = known.filter((r) => r.side === "long" && (r.actionable || r.confidence >= .35));
	const bear = known.filter((r) => r.side === "short" && (r.actionable || r.confidence >= .35));
	const bullAct = known.filter((r) => r.side === "long" && r.actionable).length;
	const bearAct = known.filter((r) => r.side === "short" && r.actionable).length;
	if (bullAct >= 3 && bearAct === 0) return pack("ai", "long", true, Math.min(.85, bullAct / known.length + .35), `Ensemble long: ${bullAct} actionable longs, no actionable short.`, "ensemble");
	if (bearAct >= 3 && bullAct === 0) return pack("ai", "short", true, Math.min(.85, bearAct / known.length + .35), `Ensemble short: ${bearAct} actionable shorts, no actionable long.`, "ensemble");
	return pack("ai", "flat", false, .3, `No quorum. Bullish inputs ${bull.length}, bearish inputs ${bear.length}.`, "ensemble");
}
function strategyName(id) {
	return STRATEGY_CATALOG.find((s) => s.id === id)?.name ?? id;
}
function liquidationPrice(entry, leverage, side) {
	const inv = 1 / leverage;
	const buffer = .0026;
	if (side === "long") return entry * (1 - inv + buffer);
	return entry * (1 + inv - buffer);
}
function liquidationDistance(mark, liq, side) {
	if (!(mark > 0)) return 0;
	if (side === "long") return (mark - liq) / mark;
	return (liq - mark) / mark;
}
function openFeeUsd(sizeUsd) {
	return sizeUsd * 6e-4;
}
function closeFeeUsd(sizeUsd) {
	return sizeUsd * 6e-4;
}
function reviewEntry(policy, req, positions) {
	const reasons = [];
	const spec = marketOf(req.asset);
	if (policy.emergency) reasons.push("Emergency stop is on. New risk is blocked.");
	if (policy.engine !== "running" && req.mode === "autopilot") reasons.push("Engine is stopped.");
	if (policy.haltReason && req.mode === "autopilot") reasons.push(`Halted: ${policy.haltReason}`);
	if (!policy.markets[req.asset]) reasons.push(`${req.asset} is not an approved market.`);
	if (!req.markOk) reasons.push("Jupiter mark is down. No new risk.");
	if (!(req.markPrice > 0)) reasons.push("Mark price is missing.");
	if (req.markAgeMs > 45e3) reasons.push("Jupiter mark is stale.");
	if (req.referencePrice == null || req.referenceAgeMs == null) reasons.push("Reference candles are missing. Entries require two sources.");
	else if (req.referenceAgeMs > 27e5) reasons.push("Reference candles are stale.");
	else if (Math.abs(req.markPrice - req.referencePrice) / req.markPrice > .02) reasons.push("Jupiter mark and reference close disagree by more than 2%.");
	if (req.volume24h < policy.minLiquidityUsd) reasons.push("24h Jupiter volume is under the liquidity floor.");
	if (req.slippageBps > policy.maxSlippageBps) reasons.push("Requested slippage exceeds the slippage cap.");
	if (req.confidence != null && req.confidence + 1e-9 < policy.minConfidence) reasons.push("Signal confidence is under the minimum.");
	if (req.leverage < spec.minLeverage - 1e-9 || req.leverage > spec.maxLeverage + 1e-9) reasons.push(`Leverage must sit inside ${spec.minLeverage}x–${spec.maxLeverage}x for this JLP market.`);
	if (req.mode === "autopilot" && req.leverage > policy.leverageLimit + 1e-9) reasons.push(`Leverage is above the autopilot cap of ${policy.leverageLimit}x.`);
	if (req.mode === "autopilot" && req.leverage > 10) reasons.push("Autopilot will not use leverage above 10x.");
	if (req.leverage > 250 || req.leverage < 1.1) reasons.push("Leverage is outside the venue range.");
	const tight = req.leverage > 5;
	if (tight && !policy.advancedLeverageAuthorized) reasons.push("Leverage above 5x needs advanced authorization.");
	if (tight && !policy.highRiskConfirmedAt) reasons.push("Type the high-risk phrase before using leverage above 5x.");
	if (!(req.collateralUsd >= 10)) reasons.push("Collateral must be at least $10.");
	if (req.collateralUsd > policy.maxCollateralPerPositionUsd + 1e-6) reasons.push("Collateral is above the per-position maximum.");
	if (req.collateralUsd > policy.maxTradingCapitalUsd + 1e-6) reasons.push("Collateral is above the authorized trading-capital limit.");
	const size = req.collateralUsd * req.leverage;
	const fee = openFeeUsd(size);
	if (fee > req.collateralUsd * .05 && !policy.highRiskConfirmedAt) reasons.push("Estimated open fee would consume more than 5% of collateral.");
	if (req.collateralUsd + fee > req.authorizedRemainingUsd + 1e-6) reasons.push("This would exceed authorized trading capital.");
	const used = positions.reduce((s, p) => s + p.collateralUsd, 0);
	if (used + req.collateralUsd > policy.collateralLimitUsd + 1e-6) reasons.push("Total collateral limit would be exceeded.");
	if (used + req.collateralUsd > policy.maxTradingCapitalUsd + 1e-6) reasons.push("Authorized trading capital would be exceeded.");
	if (positions.length >= policy.maxOpenPositions || req.openPositions >= policy.maxOpenPositions) reasons.push("Open-position limit reached.");
	if (positions.some((p) => p.asset === req.asset)) reasons.push("This market already has an open position. A second position is blocked.");
	if (req.assetExposureUsd + size > policy.maxMarketExposureUsd) reasons.push("Market exposure cap would be exceeded.");
	if (req.tradesToday >= policy.maxDailyTrades) reasons.push("Daily trade count reached.");
	const liq = liquidationPrice(req.markPrice, req.leverage, req.side);
	const dist = liquidationDistance(req.markPrice, liq, req.side);
	if (dist < .001) reasons.push("Liquidation distance is inside noise. Refused.");
	if (dist * 100 < policy.minLiquidationDistancePct - 1e-9) reasons.push(`Liquidation distance is under the ${policy.minLiquidationDistancePct}% safety floor.`);
	if (dist < .008 && !policy.highRiskConfirmedAt) reasons.push("Liquidation distance is under 0.8%. High-risk confirmation is required.");
	return {
		ok: reasons.length === 0,
		reasons
	};
}
function stopsFor(entry, side, stopBps, targetBps) {
	if (side === "long") return {
		stop: entry * (1 - stopBps / 1e4),
		target: entry * (1 + targetBps / 1e4)
	};
	return {
		stop: entry * (1 + stopBps / 1e4),
		target: entry * (1 - targetBps / 1e4)
	};
}
/** Planning estimate only. Jupiter's quote is the executable price, and only after confirmation. */
function planningPrice(mark, side, slippageBps) {
	const slip = slippageBps / 1e4;
	return side === "long" ? mark * (1 + slip) : mark * (1 - slip);
}
var HIGH_RISK_PHRASE = "AUTHORIZE HIGH LEVERAGE";
function strategies(on) {
	return {
		trend: on === "trend",
		ema: false,
		rsi: false,
		vwap: false,
		momentum: false,
		volume: false,
		volatility: false,
		mtf: false,
		ai: false
	};
}
var DEFAULT_POLICY = {
	engine: "stopped",
	emergency: false,
	haltReason: null,
	strategies: strategies("trend"),
	markets: {
		SOL: true,
		ETH: false,
		BTC: false
	},
	maxTradingCapitalUsd: 1e3,
	maxCollateralPerPositionUsd: 250,
	collateralLimitUsd: 1e3,
	leverageLimit: 2,
	advancedLeverageAuthorized: false,
	highRiskConfirmedAt: null,
	dailyLossLimitUsd: 250,
	weeklyLossLimitUsd: 750,
	maxOpenPositions: 3,
	maxMarketExposureUsd: 4e3,
	maxDrawdownPct: 15,
	maxConsecutiveLosses: 3,
	maxSlippageBps: 50,
	minLiquidityUsd: 5e5,
	maxDailyTrades: 12,
	minLiquidationDistancePct: 8,
	minConfidence: .55,
	cooldownAfterCloseMinutes: 30,
	cooldownAfterLossMinutes: 120,
	reopen: "off",
	authorizationStartedAt: null,
	authorizationExpiresAt: null
};
export { strategyName as _, MARKETS as a, STRATEGY_VERSION as c, liquidationDistance as d, liquidationPrice as f, stopsFor as g, reviewEntry as h, LEVERAGE_SOURCE as i, assessMarket as l, planningPrice as m, DEFAULT_POLICY as n, PERPS_API as o, openFeeUsd as p, HIGH_RISK_PHRASE as r, STRATEGY_CATALOG as s, ASSETS as t, closeFeeUsd as u };
