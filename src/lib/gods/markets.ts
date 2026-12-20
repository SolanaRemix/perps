/** JLP pool markets only. Beta order-book markets are a different leverage schedule. */
export const VENUE = "jupiter-jlp" as const;

/**
 * Official JLP range is 1.1x–250x on SOL, ETH, and wBTC.
 * Source: Jupiter docs, Positions & Collateral (docs.jup.ag), retrieved with the
 * perps-api v2 market-stats contract. Not applied to Beta markets.
 */
export const MIN_LEVERAGE = 1.1;
export const MAX_LEVERAGE = 250;
export const LEVERAGE_SOURCE =
  "Jupiter JLP docs: 1.1x–250x on SOL, ETH, wBTC. Beta markets are excluded.";

/** Published base taker fee. A live quote overrides this. 6 bps per side. */
export const OPEN_FEE_BPS = 6;
export const CLOSE_FEE_BPS = 6;

/**
 * Maintenance buffer used by the local liquidation model.
 * Jupiter's published liquidation uses the pool's maintenance schedule; this
 * 20 bps model is a local distance estimate for risk rejection.
 * Jupiter's quote liquidation price is authoritative when a transaction is built.
 */
export const MAINT_BPS = 20;

/** Planning slippage used only inside historical studies. Live quotes use the user's cap. */
export const PAPER_SLIPPAGE_BPS = 4;

export const ASSETS = ["SOL", "ETH", "BTC"] as const;
export type Asset = (typeof ASSETS)[number];

export type MarketSpec = {
  asset: Asset;
  mint: string;
  binanceSymbol: string;
  coinbaseProduct: string;
  maxLeverage: number;
  minLeverage: number;
};

export const MARKETS: readonly MarketSpec[] = [
  {
    asset: "SOL",
    mint: "So11111111111111111111111111111111111111112",
    binanceSymbol: "SOLUSDT",
    coinbaseProduct: "SOL-USD",
    maxLeverage: MAX_LEVERAGE,
    minLeverage: MIN_LEVERAGE,
  },
  {
    asset: "ETH",
    mint: "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs",
    binanceSymbol: "ETHUSDT",
    coinbaseProduct: "ETH-USD",
    maxLeverage: MAX_LEVERAGE,
    minLeverage: MIN_LEVERAGE,
  },
  {
    asset: "BTC",
    mint: "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh",
    binanceSymbol: "BTCUSDT",
    coinbaseProduct: "BTC-USD",
    maxLeverage: MAX_LEVERAGE,
    minLeverage: MIN_LEVERAGE,
  },
];

export function marketOf(asset: Asset): MarketSpec {
  const found = MARKETS.find((m) => m.asset === asset);
  if (!found) throw new Error(`Unknown market ${asset}`);
  return found;
}

export const PERPS_API = "https://perps-api.jup.ag/v2";

export const STRATEGY_IDS = [
  "trend",
  "ema",
  "rsi",
  "vwap",
  "momentum",
  "volume",
  "volatility",
  "mtf",
  "ai",
] as const;
export type StrategyId = (typeof STRATEGY_IDS)[number];

export const STRATEGY_VERSION = "1.0.0";
