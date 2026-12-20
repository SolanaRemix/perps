import { MARKETS, PERPS_API, type Asset, type MarketSpec } from "./markets.ts";
import type { Candle } from "./types.ts";

export type Stats = {
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
};

export type BundleMarket = {
  spec: MarketSpec;
  stats: Stats | null;
  candles: Candle[];
  candleSource: string | null;
  error: string | null;
};

export type Bundle = {
  markets: BundleMarket[];
  jupiterUp: boolean;
  candlesUp: boolean;
  detail: string;
  fetchedAt: number;
};

type Cache = { at: number; bundle: Bundle };
const g = globalThis as typeof globalThis & { __jgBundle?: Cache };

function num(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

async function readJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

export async function fetchStats(mint: string): Promise<Stats> {
  const body = (await readJson(
    `${PERPS_API}/market-stats?mint=${encodeURIComponent(mint)}`,
  )) as Record<string, unknown>;
  const price = num(body.price);
  if (price == null) throw new Error("Jupiter market-stats had no price.");
  return {
    price,
    change24h: num(body.priceChange24H) ?? 0,
    high24h: num(body.priceHigh24H) ?? price,
    low24h: num(body.priceLow24H) ?? price,
    volume24h: num(body.volume) ?? 0,
  };
}

async function fetchBinance(symbol: string): Promise<Candle[] | null> {
  const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=15m&limit=120`;
  const body = (await readJson(url)) as unknown[];
  if (!Array.isArray(body) || body.length < 60) return null;
  return body.map((row) => {
    const r = row as unknown[];
    return {
      openTime: Number(r[0]),
      open: Number(r[1]),
      high: Number(r[2]),
      low: Number(r[3]),
      close: Number(r[4]),
      volume: Number(r[5]),
    };
  });
}

async function fetchCoinbase(product: string): Promise<Candle[] | null> {
  const url = `https://api.exchange.coinbase.com/products/${encodeURIComponent(product)}/candles?granularity=900`;
  const body = (await readJson(url)) as unknown[];
  if (!Array.isArray(body) || body.length < 60) return null;
  const candles = body
    .map((row) => {
      const r = row as unknown[];
      return {
        openTime: Number(r[0]) * 1000,
        low: Number(r[1]),
        high: Number(r[2]),
        open: Number(r[3]),
        close: Number(r[4]),
        volume: Number(r[5]),
      };
    })
    .sort((a, b) => a.openTime - b.openTime);
  return candles.slice(-120);
}

async function fetchCandles(spec: MarketSpec): Promise<{ candles: Candle[]; source: string }> {
  try {
    const candles = await fetchBinance(spec.binanceSymbol);
    if (candles && candles.length >= 60) return { candles, source: "binance-15m" };
  } catch {
    /* try the second public source */
  }
  const candles = await fetchCoinbase(spec.coinbaseProduct);
  if (!candles || candles.length < 60) throw new Error(`No 15m candles for ${spec.asset}.`);
  return { candles, source: "coinbase-15m" };
}

export async function loadBundle(force = false): Promise<Bundle> {
  const now = Date.now();
  if (!force && g.__jgBundle && now - g.__jgBundle.at < 8_000) return g.__jgBundle.bundle;
  const markets = await Promise.all(
    MARKETS.map(async (spec): Promise<BundleMarket> => {
      let stats: Stats | null = null;
      let error: string | null = null;
      try {
        stats = await fetchStats(spec.mint);
      } catch (err) {
        error = err instanceof Error ? err.message : "Jupiter stats failed";
      }
      let candles: Candle[] = [];
      let candleSource: string | null = null;
      try {
        const ref = await fetchCandles(spec);
        candles = ref.candles;
        candleSource = ref.source;
      } catch (err) {
        const message = err instanceof Error ? err.message : "candles failed";
        error = error ? `${error}; ${message}` : message;
      }
      return { spec, stats, candles, candleSource, error };
    }),
  );
  const jupiterUp = markets.some((m) => m.stats != null);
  const candlesUp = markets.some((m) => m.candles.length >= 60);
  const detail = markets
    .map((m) => `${m.spec.asset}:${m.stats ? "mark" : "no-mark"}/${m.candleSource ?? "no-candles"}`)
    .join(" · ");
  const bundle: Bundle = { markets, jupiterUp, candlesUp, detail, fetchedAt: now };
  g.__jgBundle = { at: now, bundle };
  return bundle;
}

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function assertPublicAddress(value: string): string {
  const trimmed = value.trim();
  if (/\s/.test(trimmed) || /seed|mnemonic|private/i.test(trimmed)) {
    throw new Error("Paste a public address only. Seed phrases are rejected.");
  }
  if (!BASE58.test(trimmed)) throw new Error("That is not a Solana public address.");
  return trimmed;
}

export function usdcAtomic(usd: number): string {
  return Math.max(0, Math.round(usd * 1_000_000)).toString();
}

export type IncreaseResult =
  | {
      ok: true;
      quote: Record<string, unknown> | null;
      serializedTxBase64: string;
      positionPubkey: string | null;
    }
  | { ok: false; message: string };

export async function requestIncrease(input: {
  asset: Asset;
  side: "long" | "short";
  collateralUsd: number;
  leverage: number;
  slippageBps: number;
  walletAddress: string;
}): Promise<IncreaseResult> {
  const body = {
    asset: input.asset,
    inputToken: "USDC",
    inputTokenAmount: usdcAtomic(input.collateralUsd),
    leverage: String(input.leverage),
    maxSlippageBps: String(Math.round(input.slippageBps)),
    side: input.side,
    walletAddress: input.walletAddress,
  };
  try {
    const res = await fetch(`${PERPS_API}/positions/increase`, {
      method: "POST",
      signal: AbortSignal.timeout(12_000),
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await res.json()) as Record<string, unknown>;
    const tx = typeof payload.serializedTxBase64 === "string" ? payload.serializedTxBase64 : "";
    if (!res.ok || !tx) {
      const message =
        typeof payload.message === "string"
          ? payload.message
          : `Jupiter refused the proposal (${res.status}). Nothing was broadcast.`;
      return { ok: false, message };
    }
    return {
      ok: true,
      quote: payload.quote && typeof payload.quote === "object" ? (payload.quote as Record<string, unknown>) : null,
      serializedTxBase64: tx,
      positionPubkey: typeof payload.positionPubkey === "string" ? payload.positionPubkey : null,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Jupiter request failed" };
  }
}

export async function fetchPositions(address: string): Promise<{
  ok: boolean;
  detail: string;
  rows: { asset: string; side: string; sizeUsd: string; leverage: string; pnl: string }[];
}> {
  try {
    const url = new URL(`${PERPS_API}/positions`);
    url.searchParams.set("walletAddress", address);
    const body = (await readJson(url.toString())) as Record<string, unknown>;
    const list = Array.isArray(body.dataList) ? body.dataList : [];
    const rows = list.slice(0, 9).map((row) => {
      const r = row as Record<string, unknown>;
      return {
        asset: String(r.asset ?? "—"),
        side: String(r.side ?? "—"),
        sizeUsd: String(r.sizeUsd ?? "—"),
        leverage: String(r.leverage ?? "—"),
        pnl: String(r.pnlAfterFeesUsd ?? r.pnlBeforeFeesUsd ?? "—"),
      };
    });
    return { ok: true, detail: `${rows.length} open Jupiter position${rows.length === 1 ? "" : "s"}.`, rows };
  } catch (err) {
    return {
      ok: false,
      detail: err instanceof Error ? err.message : "Could not read Jupiter positions.",
      rows: [],
    };
  }
}
