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
  /** Hard ceiling the AI cannot raise. This is not a wallet balance. */
  maxTradingCapitalUsd: number;
  maxCollateralPerPositionUsd: number;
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
  minLiquidationDistancePct: number;
  minConfidence: number;
  cooldownAfterCloseMinutes: number;
  cooldownAfterLossMinutes: number;
  reopen: "off" | "conditional";
  authorizationStartedAt: string | null;
  authorizationExpiresAt: string | null;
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
  maxTradingCapitalUsd: 1000,
  maxCollateralPerPositionUsd: 250,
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
  minLiquidationDistancePct: 8,
  minConfidence: 0.55,
  cooldownAfterCloseMinutes: 30,
  cooldownAfterLossMinutes: 120,
  reopen: "off",
  authorizationStartedAt: null,
  authorizationExpiresAt: null,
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
  /** Remaining authorized capital, not a custodied balance. */
  cashUsd: number;
  positions: Position[];
};

export type IntentAction =
  | { type: "open"; draft: OpenDraft }
  | { type: "close"; positionId: string; price: number; reason: string };

export type TickPlan = {
  actions: IntentAction[];
  notes: string[];
  haltReason: string | null;
  assessments: Array<Assessment & { asset: Asset }>;
};

export type MarketView = {
  asset: Asset;
  mint: string;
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
  longLiquidityUsd: number | null;
  shortLiquidityUsd: number | null;
  longBorrowPct: number | null;
  shortBorrowPct: number | null;
  openFeePercent: number | null;
  tradeable: boolean;
};

export type PositionView = {
  id: string;
  asset: Asset | string;
  side: Side | string;
  leverage: number;
  collateralUsd: number;
  sizeUsd: number;
  entryPrice: number;
  markPrice: number | null;
  liquidationPrice: number;
  stopPrice: number | null;
  targetPrice: number | null;
  strategy: string;
  unrealizedUsd: number | null;
  distancePct: number | null;
  openedAt: string;
  source: "jupiter" | "reconciled";
  tpsl: string;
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

export type ExecutionView = {
  id: string;
  status: string;
  kind: string;
  detail: string;
  txPreview: string | null;
  fullTx: string | null;
  signature: string | null;
  at: string;
};

export type ProviderView = {
  id: string;
  name: string;
  description: string;
  registrationUrl: string;
  docsUrl: string;
  required: boolean;
  needsKey: boolean;
  enabled: boolean;
  status: string;
  detail: string;
  features: string;
};

export type BillingView = {
  planName: string;
  monthlyUsd: number;
  tradingFeeBps: number;
  automationFeeUsd: number;
  treasury: string | null;
  blocker: string | null;
  note: string;
  rows: {
    id: string;
    status: string;
    detail: string;
    usd: number | null;
    sol: number | null;
    signature: string | null;
    at: string;
  }[];
};

export type DeskView = {
  generatedAt: string;
  mode: "mainnet";
  network: "solana-mainnet-beta";
  liveExecution: "BLOCKED" | "READY";
  blockReason: string;
  custody: { model: string; delegatedSigner: "BLOCKED"; disclosure: string };
  worker: { running: boolean; lastTickAt: string | null; tickCount: number; lastNote: string | null };
  provider: { jupiter: "up" | "down"; candles: "up" | "down"; rpc: "up" | "down" | "unknown"; detail: string };
  markets: MarketView[];
  policy: Policy;
  capital: {
    authorizedUsd: number;
    allocatedUsd: number;
    availableUsd: number;
    atRiskUsd: number;
    unrealizedUsd: number | null;
    realizedUsd: number;
    reservedUsd: number;
    drawdownPct: number | null;
    account: {
      verified: boolean;
      equityUsd: number | null;
      freeUsd: null;
      label: string;
    };
    source: string;
  };
  positions: PositionView[];
  signals: SignalView[];
  events: { id: string; message: string; at: string }[];
  notifications: { id: string; level: string; title: string; body: string; at: string }[];
  wallet: { address: string | null };
  providerTrades: { action: string; asset: string; side: string; fee: string; at: string }[];
  series: Record<Asset, { t: number; c: number }[]>;
  executions: ExecutionView[];
  providers: ProviderView[];
  billing: BillingView;
  study: {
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
