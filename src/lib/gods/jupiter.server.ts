import { MARKETS, PERPS_API, type Asset, type MarketSpec } from "./markets.ts";
import {
  MAINNET_GENESIS,
  MAINNET_RPC,
  assertMainnetUrl,
  usdFromProvider,
} from "./execution.ts";
import type { Candle, Position, Side, StrategyId } from "./types.ts";

export type Stats = {
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
};

export type PoolInfo = {
  longAvailableLiquidity: number;
  shortAvailableLiquidity: number;
  longBorrowRatePercent: number;
  shortBorrowRatePercent: number;
  openFeePercent: number;
  maxPriceImpactFeePercent: number | null;
};

export type BundleMarket = {
  spec: MarketSpec;
  stats: Stats | null;
  pool: PoolInfo | null;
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
const g = globalThis as typeof globalThis & {
  __jgBundle?: Cache;
  __jgCircuit?: { failures: number; openUntil: number };
};

export class ProviderError extends Error {
  kind: "timeout" | "rate_limit" | "client" | "server" | "circuit" | "network" | "invalid";
  constructor(kind: ProviderError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

function circuit(): { failures: number; openUntil: number } {
  if (!g.__jgCircuit) g.__jgCircuit = { failures: 0, openUntil: 0 };
  return g.__jgCircuit;
}

function beforeCall(): void {
  const state = circuit();
  if (Date.now() < state.openUntil) {
    throw new ProviderError("circuit", "Jupiter circuit is open after repeated failures. No request was sent.");
  }
}

function noteSuccess(): void {
  const state = circuit();
  state.failures = 0;
  state.openUntil = 0;
}

function noteFailure(): void {
  const state = circuit();
  state.failures += 1;
  if (state.failures >= 4) state.openUntil = Date.now() + 30_000;
}

function num(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

async function readJson(url: string, attempt = 0): Promise<unknown> {
  assertMainnetUrl(url, "perps");
  beforeCall();
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: { accept: "application/json" },
    });
    if (res.status === 429) {
      noteFailure();
      throw new ProviderError("rate_limit", `Jupiter rate limited ${url}`);
    }
    if (!res.ok) {
      noteFailure();
      const kind = res.status >= 500 ? "server" : "client";
      throw new ProviderError(kind, `${res.status} ${url}`);
    }
    noteSuccess();
    return res.json();
  } catch (error) {
    if (error instanceof ProviderError) throw error;
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    if (attempt < 1 && !timedOut) {
      return readJson(url, attempt + 1);
    }
    noteFailure();
    throw new ProviderError(timedOut ? "timeout" : "network", error instanceof Error ? error.message : "Jupiter request failed");
  }
}

export async function fetchStats(mint: string): Promise<Stats> {
  const body = (await readJson(`${PERPS_API}/market-stats?mint=${encodeURIComponent(mint)}`)) as Record<
    string,
    unknown
  >;
  const price = num(body.price);
  if (price == null || price <= 0) throw new ProviderError("invalid", "Jupiter market-stats had no price.");
  return {
    price,
    change24h: num(body.priceChange24H) ?? 0,
    high24h: num(body.priceHigh24H) ?? price,
    low24h: num(body.priceLow24H) ?? price,
    volume24h: num(body.volume) ?? 0,
  };
}

export async function fetchPool(mint: string): Promise<PoolInfo> {
  const body = (await readJson(`${PERPS_API}/pool-info?mint=${encodeURIComponent(mint)}`)) as Record<
    string,
    unknown
  >;
  const longLiq = num(body.longAvailableLiquidity);
  const shortLiq = num(body.shortAvailableLiquidity);
  if (longLiq == null || shortLiq == null) {
    throw new ProviderError("invalid", "Jupiter pool-info was missing liquidity.");
  }
  return {
    longAvailableLiquidity: longLiq,
    shortAvailableLiquidity: shortLiq,
    longBorrowRatePercent: num(body.longBorrowRatePercent) ?? 0,
    shortBorrowRatePercent: num(body.shortBorrowRatePercent) ?? 0,
    openFeePercent: num(body.openFeePercent) ?? 0,
    maxPriceImpactFeePercent: num(body.maxPriceImpactFeePercent),
  };
}

async function fetchBinance(symbol: string): Promise<Candle[] | null> {
  const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=15m&limit=120`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} binance`);
  const body = (await res.json()) as unknown[];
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
  const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} coinbase`);
  const body = (await res.json()) as unknown[];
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
    /* second public source */
  }
  const candles = await fetchCoinbase(spec.coinbaseProduct);
  if (!candles || candles.length < 60) throw new Error(`No 15m candles for ${spec.asset}.`);
  return { candles, source: "coinbase-15m" };
}

export function listDiscoveredMarkets(): Array<MarketSpec & { tradeable: boolean; discoveredFrom: string }> {
  return MARKETS.map((spec) => ({
    ...spec,
    tradeable: false,
    discoveredFrom: "JLP registry in markets.ts. Tradeable only after market-stats returns a price.",
  }));
}

export async function loadBundle(force = false): Promise<Bundle> {
  const now = Date.now();
  if (!force && g.__jgBundle && now - g.__jgBundle.at < 8_000) return g.__jgBundle.bundle;
  const markets = await Promise.all(
    MARKETS.map(async (spec): Promise<BundleMarket> => {
      let stats: Stats | null = null;
      let pool: PoolInfo | null = null;
      let error: string | null = null;
      try {
        stats = await fetchStats(spec.mint);
      } catch (err) {
        error = err instanceof Error ? err.message : "Jupiter stats failed";
      }
      try {
        pool = await fetchPool(spec.mint);
      } catch (err) {
        const message = err instanceof Error ? err.message : "pool failed";
        error = error ? `${error}; ${message}` : message;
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
      return { spec, stats, pool, candles, candleSource, error };
    }),
  );
  const jupiterUp = markets.some((m) => m.stats != null);
  const candlesUp = markets.some((m) => m.candles.length >= 60);
  const detail = markets
    .map((m) => `${m.spec.asset}:${m.stats ? "mark" : "no-mark"}/${m.pool ? "pool" : "no-pool"}/${m.candleSource ?? "no-candles"}`)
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

export type TxBuild =
  | {
      ok: true;
      quote: Record<string, unknown> | null;
      serializedTxBase64: string;
      positionPubkey: string | null;
      requireKeeperSignature: boolean | null;
      txMetadata: Record<string, unknown> | null;
    }
  | { ok: false; message: string };

async function postPerps(path: string, body: unknown): Promise<Record<string, unknown>> {
  const url = assertMainnetUrl(`${PERPS_API}${path}`, "perps");
  beforeCall();
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(12_000),
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      noteFailure();
      const message = typeof payload.message === "string" ? payload.message : `Jupiter refused ${path} (${res.status}).`;
      throw new ProviderError(res.status === 429 ? "rate_limit" : res.status >= 500 ? "server" : "client", message);
    }
    noteSuccess();
    return payload;
  } catch (error) {
    if (error instanceof ProviderError) throw error;
    noteFailure();
    throw new ProviderError(
      error instanceof Error && error.name === "TimeoutError" ? "timeout" : "network",
      error instanceof Error ? error.message : "Jupiter request failed",
    );
  }
}

function readTx(payload: Record<string, unknown>, fallback: string): TxBuild {
  const tx = typeof payload.serializedTxBase64 === "string" ? payload.serializedTxBase64 : "";
  if (!tx) return { ok: false, message: fallback };
  return {
    ok: true,
    quote: payload.quote && typeof payload.quote === "object" ? (payload.quote as Record<string, unknown>) : null,
    serializedTxBase64: tx,
    positionPubkey: typeof payload.positionPubkey === "string" ? payload.positionPubkey : null,
    requireKeeperSignature:
      typeof payload.requireKeeperSignature === "boolean" ? payload.requireKeeperSignature : null,
    txMetadata:
      payload.txMetadata && typeof payload.txMetadata === "object"
        ? (payload.txMetadata as Record<string, unknown>)
        : null,
  };
}

export async function requestIncrease(input: {
  asset: Asset;
  side: Side;
  collateralUsd: number;
  leverage: number;
  slippageBps: number;
  walletAddress: string;
}): Promise<TxBuild> {
  try {
    const payload = await postPerps("/positions/increase", {
      asset: input.asset,
      inputToken: "USDC",
      inputTokenAmount: usdcAtomic(input.collateralUsd),
      leverage: String(input.leverage),
      maxSlippageBps: String(Math.round(input.slippageBps)),
      side: input.side,
      walletAddress: input.walletAddress,
    });
    return readTx(payload, "Jupiter did not return a serialized transaction. Nothing was signed or submitted.");
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Jupiter request failed" };
  }
}

export async function requestDecrease(input: {
  positionPubkey: string;
  entirePosition?: boolean;
  sizeUsd?: number | null;
  slippageBps: number;
  receiveToken?: "USDC" | "SOL" | "ETH" | "BTC";
}): Promise<TxBuild> {
  try {
    const payload = await postPerps("/positions/decrease", {
      positionPubkey: input.positionPubkey,
      entirePosition: input.entirePosition ?? false,
      sizeUsdDelta: input.entirePosition || input.sizeUsd == null ? null : usdcAtomic(input.sizeUsd),
      collateralUsdDelta: null,
      maxSlippageBps: String(Math.round(input.slippageBps)),
      receiveToken: input.receiveToken ?? "USDC",
    });
    return readTx(payload, "Jupiter did not return a decrease transaction. The position was not closed.");
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Jupiter decrease failed" };
  }
}

export async function requestTpsl(input: {
  walletAddress: string;
  positionPubkey: string;
  triggerPriceUsd: number;
  requestType: "tp" | "sl";
}): Promise<TxBuild> {
  try {
    const payload = await postPerps("/tpsl", {
      walletAddress: input.walletAddress,
      positionPubkey: input.positionPubkey,
      tpsl: [
        {
          requestType: input.requestType,
          receiveToken: "USDC",
          triggerPrice: usdcAtomic(input.triggerPriceUsd),
          entirePosition: true,
        },
      ],
    });
    return readTx(payload, "Jupiter did not return a TP/SL transaction. No stop is active.");
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Jupiter TP/SL failed" };
  }
}

export async function requestCloseAll(walletAddress: string): Promise<
  | { ok: true; txs: { serializedTxBase64: string; positionRequestPubkey: string | null }[]; blockhash: string | null }
  | { ok: false; message: string }
> {
  try {
    const payload = await postPerps("/positions/close-all", { walletAddress });
    const list = Array.isArray(payload.serializedTxs) ? payload.serializedTxs : [];
    const txs = list
      .map((row) => {
        const r = row as Record<string, unknown>;
        const serializedTxBase64 = typeof r.serializedTxBase64 === "string" ? r.serializedTxBase64 : "";
        if (!serializedTxBase64) return null;
        return {
          serializedTxBase64,
          positionRequestPubkey: typeof r.positionRequestPubkey === "string" ? r.positionRequestPubkey : null,
        };
      })
      .filter((row): row is { serializedTxBase64: string; positionRequestPubkey: string | null } => row != null);
    if (!txs.length) return { ok: false, message: "Jupiter returned no close transactions. Nothing was submitted." };
    const meta = payload.txMetadata && typeof payload.txMetadata === "object" ? (payload.txMetadata as Record<string, unknown>) : null;
    return { ok: true, txs, blockhash: meta && typeof meta.blockhash === "string" ? meta.blockhash : null };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Close-all failed" };
  }
}

export async function relaySignedTransaction(input: {
  action:
    | "increase-position"
    | "decrease-position"
    | "create-tpsl"
    | "tpsl";
  serializedTxBase64: string;
}): Promise<{ ok: true; txid: string } | { ok: false; message: string }> {
  if (input.serializedTxBase64.length < 32 || /seed|mnemonic|private/i.test(input.serializedTxBase64)) {
    return { ok: false, message: "Refusing that payload. Sign the Jupiter transaction in your wallet." };
  }
  try {
    const payload = await postPerps("/transaction/execute", {
      action: input.action,
      serializedTxBase64: input.serializedTxBase64,
    });
    const txid = typeof payload.txid === "string" ? payload.txid : "";
    if (!txid) return { ok: false, message: "Jupiter execute did not return a transaction id. Not confirmed." };
    return { ok: true, txid };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Execute relay failed" };
  }
}

export type LivePosition = Position & {
  pnlUsd: number | null;
  markPrice: number | null;
  tpsl: string;
  source: "jupiter";
};

function assetOf(value: string): Asset | null {
  if (value === "SOL" || value === "ETH" || value === "BTC") return value;
  return null;
}

export function normalizePosition(row: Record<string, unknown>): LivePosition | null {
  const asset = assetOf(String(row.asset ?? ""));
  const side = row.side === "long" || row.side === "short" ? row.side : null;
  if (!asset || !side) return null;
  const id = typeof row.positionPubkey === "string" ? row.positionPubkey : "";
  if (!id) return null;
  const tpsl = Array.isArray(row.tpslRequests) ? row.tpslRequests : [];
  const trigger = (type: string) => {
    const hit = tpsl.find((item) => (item as Record<string, unknown>).requestType === type) as
      | Record<string, unknown>
      | undefined;
    return hit ? usdFromProvider(hit.triggerPriceUsd, "raw6") : null;
  };
  const created = num(row.createdTime);
  return {
    id,
    asset,
    side,
    leverage: num(row.leverage) ?? 0,
    collateralUsd: usdFromProvider(row.collateralUsd, "raw6") ?? 0,
    sizeUsd: usdFromProvider(row.sizeUsd, "raw6") ?? 0,
    entryPrice: usdFromProvider(row.entryPriceUsd, "raw6") ?? 0,
    stopPrice: trigger("sl") ?? 0,
    targetPrice: trigger("tp") ?? 0,
    liquidationPrice: usdFromProvider(row.liquidationPriceUsd, "raw6") ?? 0,
    strategy: "trend" as StrategyId,
    openedAt: created ? created * 1000 : Date.now(),
    deadline: 0,
    openFeeUsd: usdFromProvider(row.openFeesUsd, "raw6") ?? 0,
    idempotencyKey: id,
    pnlUsd: usdFromProvider(row.pnlAfterFeesUsd, "raw6"),
    markPrice: usdFromProvider(row.markPriceUsd, "raw6"),
    tpsl: tpsl.length ? `${tpsl.length} on-chain request${tpsl.length === 1 ? "" : "s"}` : "No TP/SL request on the position",
    source: "jupiter",
  };
}

export async function fetchPositions(address: string): Promise<{
  ok: boolean;
  detail: string;
  rows: LivePosition[];
}> {
  try {
    const url = new URL(`${PERPS_API}/positions`);
    url.searchParams.set("walletAddress", address);
    const body = (await readJson(url.toString())) as Record<string, unknown>;
    const list = Array.isArray(body.dataList) ? body.dataList : [];
    const rows = list
      .map((row) => normalizePosition(row as Record<string, unknown>))
      .filter((row): row is LivePosition => row != null);
    return {
      ok: true,
      detail: `${rows.length} open Jupiter position${rows.length === 1 ? "" : "s"} on mainnet.`,
      rows,
    };
  } catch (err) {
    return {
      ok: false,
      detail: err instanceof Error ? err.message : "Could not read Jupiter positions.",
      rows: [],
    };
  }
}

export async function fetchTrades(address: string): Promise<{
  ok: boolean;
  detail: string;
  rows: { action: string; asset: string; side: string; fee: string; at: string }[];
}> {
  try {
    const url = new URL(`${PERPS_API}/trades`);
    url.searchParams.set("walletAddress", address);
    const body = (await readJson(url.toString())) as Record<string, unknown>;
    const list = Array.isArray(body.dataList) ? body.dataList : [];
    const rows = list.slice(0, 8).map((row) => {
      const r = row as Record<string, unknown>;
      const created = num(r.createdTime);
      return {
        action: String(r.action ?? "—"),
        asset: String(r.asset ?? r.mint ?? "—"),
        side: String(r.side ?? "—"),
        fee: String(r.fee ?? "—"),
        at: created ? new Date(created * 1000).toISOString() : "",
      };
    });
    return { ok: true, detail: `${num(body.count) ?? rows.length} Jupiter trades.`, rows };
  } catch (err) {
    return { ok: false, detail: err instanceof Error ? err.message : "Trade history failed.", rows: [] };
  }
}

export async function checkJupiterHealth(): Promise<{ ok: boolean; detail: string }> {
  try {
    const stats = await fetchStats(MARKETS[0].mint);
    return { ok: stats.price > 0, detail: `SOL mark ${stats.price}` };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : "Jupiter health failed" };
  }
}

type RpcResult = { result?: unknown; error?: { message?: string } };

async function rpc(method: string, params: unknown[], endpoint = MAINNET_RPC): Promise<unknown> {
  const url = assertMainnetUrl(endpoint, "rpc");
  const res = await fetch(url, {
    method: "POST",
    signal: AbortSignal.timeout(12_000),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`RPC ${res.status}`);
  const body = (await res.json()) as RpcResult;
  if (body.error) throw new Error(body.error.message ?? "RPC error");
  return body.result;
}

export async function checkMainnetRpc(endpoint = MAINNET_RPC): Promise<{ ok: boolean; detail: string }> {
  try {
    const hash = await rpc("getGenesisHash", [], endpoint);
    if (hash !== MAINNET_GENESIS) {
      return { ok: false, detail: "RPC genesis is not Solana mainnet-beta. Refused." };
    }
    return { ok: true, detail: "Genesis matches mainnet-beta." };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : "RPC check failed" };
  }
}

export type ChainReceipt = {
  found: boolean;
  confirmed: boolean;
  err: string | null;
};

export async function simulateUnsignedTransaction(
  txBase64: string,
  endpoint = MAINNET_RPC,
): Promise<{ ok: boolean; detail: string; err: string | null; value: { err?: unknown } | null }> {
  if (!txBase64 || txBase64.length < 32 || /seed|mnemonic|private/i.test(txBase64)) {
    return {
      ok: false,
      detail: "Refusing to simulate that payload.",
      err: "invalid payload",
      value: { err: "invalid payload" },
    };
  }
  try {
    const gate = await checkMainnetRpc(endpoint);
    if (!gate.ok) {
      return { ok: false, detail: gate.detail, err: null, value: null };
    }
    const result = (await rpc(
      "simulateTransaction",
      [txBase64, { encoding: "base64", sigVerify: false, replaceRecentBlockhash: true, commitment: "processed" }],
      endpoint,
    )) as { value?: { err?: unknown } } | null;
    const value = result?.value ?? null;
    if (!value) return { ok: false, detail: "RPC returned no simulation value.", err: null, value: null };
    if (value.err) {
      const err = typeof value.err === "string" ? value.err : JSON.stringify(value.err);
      return { ok: false, detail: err, err, value };
    }
    return { ok: true, detail: "Simulation returned no program error.", err: null, value };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Simulation request failed";
    return { ok: false, detail, err: null, value: null };
  }
}

export async function confirmMainnetSignature(signature: string, endpoint = MAINNET_RPC): Promise<ChainReceipt> {
  const gate = await checkMainnetRpc(endpoint);
  if (!gate.ok) throw new Error(gate.detail);
  const result = (await rpc(
    "getTransaction",
    [signature, { encoding: "json", commitment: "confirmed", maxSupportedTransactionVersion: 0 }],
    endpoint,
  )) as { meta?: { err?: unknown }; slot?: number } | null;
  if (!result) return { found: false, confirmed: false, err: null };
  const err = result.meta?.err;
  if (err) return { found: true, confirmed: true, err: typeof err === "string" ? err : JSON.stringify(err) };
  return { found: true, confirmed: true, err: null };
}

export async function checkCoinGecko(): Promise<{ ok: boolean; detail: string }> {
  try {
    const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd", {
      signal: AbortSignal.timeout(8000),
      headers: { accept: "application/json" },
    });
    if (!res.ok) return { ok: false, detail: `CoinGecko ${res.status}` };
    const body = (await res.json()) as { solana?: { usd?: number } };
    const usd = body.solana?.usd;
    if (!(usd && usd > 0)) return { ok: false, detail: "CoinGecko returned no SOL price." };
    return { ok: true, detail: `SOL ${usd}` };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : "CoinGecko failed" };
  }
}
