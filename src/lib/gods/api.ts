import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { DeskView } from "./types.ts";

const asset = z.enum(["SOL", "ETH", "BTC"]);
const side = z.enum(["long", "short"]);
const strategy = z.enum([
  "trend",
  "ema",
  "rsi",
  "vwap",
  "momentum",
  "volume",
  "volatility",
  "mtf",
  "ai",
]);

const policyPatch = z.object({
  strategies: z
    .object({
      trend: z.boolean().optional(),
      ema: z.boolean().optional(),
      rsi: z.boolean().optional(),
      vwap: z.boolean().optional(),
      momentum: z.boolean().optional(),
      volume: z.boolean().optional(),
      volatility: z.boolean().optional(),
      mtf: z.boolean().optional(),
      ai: z.boolean().optional(),
    })
    .optional(),
  markets: z
    .object({
      SOL: z.boolean().optional(),
      ETH: z.boolean().optional(),
      BTC: z.boolean().optional(),
    })
    .optional(),
  collateralLimitUsd: z.number().optional(),
  leverageLimit: z.number().optional(),
  advancedLeverageAuthorized: z.boolean().optional(),
  highRiskPhrase: z.string().max(80).optional(),
  dailyLossLimitUsd: z.number().optional(),
  weeklyLossLimitUsd: z.number().optional(),
  maxOpenPositions: z.number().optional(),
  maxMarketExposureUsd: z.number().optional(),
  maxDrawdownPct: z.number().optional(),
  maxConsecutiveLosses: z.number().optional(),
  maxSlippageBps: z.number().optional(),
  minLiquidityUsd: z.number().optional(),
  maxDailyTrades: z.number().optional(),
  reopen: z.enum(["off", "conditional"]).optional(),
});

const trade = z.object({
  asset,
  side,
  collateralUsd: z.number().positive().max(1_000_000),
  leverage: z.number().min(1.1).max(250),
  highRiskPhrase: z.string().max(80).optional(),
});

export const getDesk = createServerFn({ method: "GET" }).handler(async (): Promise<DeskView> => {
  const { loadDesk } = await import("./desk.server");
  return loadDesk();
});

export const updatePolicy = createServerFn({ method: "POST" })
  .validator((input: unknown) => policyPatch.parse(input))
  .handler(async ({ data }) => {
    const { savePolicy } = await import("./desk.server");
    return savePolicy(data);
  });

export const startAutopilot = createServerFn({ method: "POST" }).handler(async () => {
  const { startEngine } = await import("./desk.server");
  return startEngine();
});

export const stopAutopilot = createServerFn({ method: "POST" }).handler(async () => {
  const { stopEngine } = await import("./desk.server");
  return stopEngine();
});

export const tripEmergency = createServerFn({ method: "POST" }).handler(async () => {
  const { emergencyStop } = await import("./desk.server");
  return emergencyStop();
});

export const liftEmergency = createServerFn({ method: "POST" }).handler(async () => {
  const { clearEmergency } = await import("./desk.server");
  return clearEmergency();
});

export const flattenBook = createServerFn({ method: "POST" }).handler(async () => {
  const { flattenPaper } = await import("./desk.server");
  return flattenPaper();
});

export const saveWallet = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ address: z.string().max(120).nullable() }).parse(input))
  .handler(async ({ data }) => {
    const { setWatchWallet } = await import("./desk.server");
    return setWatchWallet(data.address);
  });

export const requestProposal = createServerFn({ method: "POST" })
  .validator((input: unknown) => trade.parse(input))
  .handler(async ({ data }) => {
    const { proposeTrade } = await import("./desk.server");
    return proposeTrade(data);
  });

export const fillPaper = createServerFn({ method: "POST" })
  .validator((input: unknown) => trade.parse(input))
  .handler(async ({ data }) => {
    const { paperFill } = await import("./desk.server");
    return paperFill(data);
  });

export const runBacktest = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ asset, strategy }).parse(input))
  .handler(async ({ data }) => {
    const { runStoredBacktest } = await import("./desk.server");
    return runStoredBacktest(data.asset, data.strategy);
  });
