import type { Asset, StrategyId } from "./markets.ts";

export type { Asset, StrategyId } from "./markets.ts";

export type Side = "long" | "short";

export type Candle = {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type Policy = {
  engine: "stopped" | "running";
  emergency: boolean;
  haltReason: string | null;
  strategies: Record<StrategyId, boolean>;
  markets: Record<Asset, boolean>;
  collateralLimitUsd: number;
  leverageLimit: number;
  advancedLeverageAuthorized: boolean;
  highRiskConfirmedAt: string | null;
  dailyLossLimitUsd: number;
  weeklyLossLimitUsd: number;
  maxOpenPositions: number;
  maxMarketExposureUsd: number;
  maxDrawdownPct: number;
  maxConsecutiveLosses: number;
  maxSlippageBps: number;
  minLiquidityUsd: number;
  maxDailyTrades: number;
  reopen: "off" | "conditional";
  authorizationStartedAt: string | null;
  authorizationExpiresAt: string | null;
  paperEquitySeed: number;
};

export const HIGH_RISK_PHRASE = "AUTHORIZE HIGH LEVERAGE";

function strategies(on: StrategyId | null): Record<StrategyId, boolean> {
  return {
    trend: on === "trend",
    ema: false,
    rsi: false,
    vwap: false,
    momentum: false,
    volume: false,
    volatility: false,
    mtf: false,
    ai: false,
  };
}

export const DEFAULT_POLICY: Policy = {
  engine: "stopped",
  emergency: false,
  haltReason: null,
  strategies: strategies("trend"),
  markets: { SOL: true, ETH: false, BTC: false },
  collateralLimitUsd: 1000,
  leverageLimit: 2,
  advancedLeverageAuthorized: false,
  highRiskConfirmedAt: null,
  dailyLossLimitUsd: 250,
  weeklyLossLimitUsd: 750,
  maxOpenPositions: 3,
  maxMarketExposureUsd: 4000,
  maxDrawdownPct: 15,
  maxConsecutiveLosses: 3,
  maxSlippageBps: 50,
  minLiquidityUsd: 500_000,
  maxDailyTrades: 12,
  reopen: "off",
  authorizationStartedAt: null,
  authorizationExpiresAt: null,
  paperEquitySeed: 10_000,
};

export type Mark = {
  price: number;
  volume24h: number;
  observedAt: number;
  referencePrice: number | null;
  referenceAt: number | null;
  ok: boolean;
};

export type Position = {
  id: string;
  asset: Asset;
  side: Side;
  leverage: number;
  collateralUsd: number;
  sizeUsd: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  liquidationPrice: number;
  strategy: StrategyId;
  openedAt: number;
  deadline: number;
  openFeeUsd: number;
  idempotencyKey: string;
};

export type OpenDraft = Omit<Position, "id" | "openedAt"> & {
  slippageBps: number;
};

export type ClosedTrade = {
  positionId: string;
  asset: Asset;
  side: Side;
  strategy: StrategyId;
  entryPrice: number;
  exitPrice: number;
  leverage: number;
  collateralUsd: number;
  sizeUsd: number;
  realizedPnlUsd: number;
  feesUsd: number;
  openedAt: number;
  closedAt: number;
  reason: string;
  idempotencyKey: string;
};

export type PriorClose = {
  asset: Asset;
  reason: string;
  closedAt: number;
};

export type Assessment = {
  strategy: StrategyId;
  version: string;
  side: Side | "flat";
  actionable: boolean;
  confidence: number;
  reason: string;
  stopBps: number;
  targetBps: number;
  maxHoldMinutes: number;
  regime: string;
};

export type BookState = {
  cashUsd: number;
  positions: Position[];
};

export type PaperAction =
  | { type: "open"; draft: OpenDraft }
  | { type: "close"; positionId: string; price: number; reason: string };

export type TickPlan = {
  actions: PaperAction[];
  notes: string[];
  haltReason: string | null;
  assessments: Array<Assessment & { asset: Asset }>;
};

export type MarketView = {
  asset: Asset;
  price: number | null;
  change24h: number | null;
  high24h: number | null;
  low24h: number | null;
  volume24h: number | null;
  observedAt: string | null;
  maxLeverage: number;
  minLeverage: number;
  leverageSource: string;
  referencePrice: number | null;
  referenceSource: string | null;
  agreement: "agree" | "diverge" | "single" | "down";
};

export type PositionView = {
  id: string;
  asset: Asset;
  side: Side;
  leverage: number;
  collateralUsd: number;
  sizeUsd: number;
  entryPrice: number;
  markPrice: number | null;
  liquidationPrice: number;
  stopPrice: number;
  targetPrice: number;
  strategy: string;
  unrealizedUsd: number | null;
  distancePct: number | null;
  openedAt: string;
};

export type SignalView = {
  asset: Asset;
  strategy: StrategyId;
  name: string;
  version: string;
  side: Side | "flat";
  actionable: boolean;
  confidence: number;
  reason: string;
  regime: string;
  decision: string;
};

export type ProposalView = {
  id: string;
  status: string;
  detail: string;
  txPreview: string | null;
  fullTx: string | null;
  at: string;
};

export type DeskView = {
  generatedAt: string;
  mode: "paper";
  liveExecution: "BLOCKED";
  blockReason: string;
  worker: { running: boolean; lastTickAt: string | null; tickCount: number; lastNote: string | null };
  provider: { jupiter: "up" | "down"; candles: "up" | "down"; detail: string };
  markets: MarketView[];
  policy: Policy;
  account: {
    cashUsd: number;
    equityUsd: number;
    lockedUsd: number;
    unrealizedUsd: number;
    realizedUsd: number;
    peakUsd: number;
    drawdownPct: number;
    availableUsd: number;
  };
  positions: PositionView[];
  signals: SignalView[];
  events: { id: string; message: string; at: string }[];
  notifications: { id: string; level: string; title: string; body: string; at: string }[];
  wallet: { address: string | null };
  jupiterPositions: {
    ok: boolean;
    detail: string;
    rows: { asset: string; side: string; sizeUsd: string; leverage: string; pnl: string }[];
  };
  series: Record<Asset, { t: number; c: number }[]>;
  equity: { t: number; e: number }[];
  performance: { strategy: string; trades: number; wins: number; pnl: number }[];
  proposals: ProposalView[];
  backtest: {
    asset: string;
    strategy: string;
    trades: number;
    wins: number;
    pnl: number;
    maxDrawdownPct: number;
    source: string;
    at: string;
  } | null;
  authorization: string;
};

