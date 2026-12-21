import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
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
  maxTradingCapitalUsd: z.number().optional(),
  maxCollateralPerPositionUsd: z.number().optional(),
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
  minLiquidationDistancePct: z.number().optional(),
  minConfidence: z.number().optional(),
  cooldownAfterCloseMinutes: z.number().optional(),
  cooldownAfterLossMinutes: z.number().optional(),
  reopen: z.enum(["off", "conditional"]).optional(),
});

const trade = z.object({
  asset,
  side,
  collateralUsd: z.number().positive().max(1_000_000),
  leverage: z.number().min(1.1).max(250),
  highRiskPhrase: z.string().max(80).optional(),
});

export const getDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DeskView> => {
    const { loadDesk } = await import("./desk.server");
    return loadDesk(context.userId);
  });

export const updatePolicy = createServerFn({ method: "POST" })
  .validator((input: unknown) => policyPatch.parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { savePolicy } = await import("./desk.server");
    return savePolicy(context.userId, data);
  });

export const startAutopilot = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const { startEngine } = await import("./desk.server");
  return startEngine(context.userId);
});

export const stopAutopilot = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const { stopEngine } = await import("./desk.server");
  return stopEngine(context.userId);
});

export const tripEmergency = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const { emergencyStop } = await import("./desk.server");
  return emergencyStop(context.userId);
});

export const liftEmergency = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const { clearEmergency } = await import("./desk.server");
  return clearEmergency(context.userId);
});

export const closeAll = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const { closeAllLive } = await import("./desk.server");
  return closeAllLive(context.userId);
});

export const closeOne = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ positionPubkey: z.string().min(32).max(64) }).parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { closeLivePosition } = await import("./desk.server");
    return closeLivePosition(context.userId, data.positionPubkey);
  });

export const protectPosition = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        positionPubkey: z.string().min(32).max(64),
        triggerPriceUsd: z.number().positive(),
        requestType: z.enum(["tp", "sl"]),
      })
      .parse(input),
  )
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { requestProtect } = await import("./desk.server");
    return requestProtect(context.userId, data);
  });

export const saveWallet = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ address: z.string().max(120).nullable() }).parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { setWatchWallet } = await import("./desk.server");
    return setWatchWallet(context.userId, data.address);
  });

export const requestProposal = createServerFn({ method: "POST" })
  .validator((input: unknown) => trade.parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { proposeTrade } = await import("./desk.server");
    return proposeTrade(context.userId, data);
  });

export const submitSignature = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ orderId: z.string().min(4).max(80), signature: z.string().min(32).max(120) }).parse(input),
  )
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { submitSignature: confirm } = await import("./desk.server");
    return confirm(context.userId, data);
  });

export const relaySigned = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ orderId: z.string().min(4).max(80), signedTxBase64: z.string().min(32).max(20_000) }).parse(input),
  )
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { relaySigned: relay } = await import("./desk.server");
    return relay(context.userId, data);
  });

export const runBacktest = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ asset, strategy }).parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { runStoredBacktest } = await import("./desk.server");
    return runStoredBacktest(context.userId, data.asset, data.strategy);
  });

export const setProvider = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ id: z.string().max(40), enabled: z.boolean() }).parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { setProviderEnabled } = await import("./desk.server");
    return setProviderEnabled(context.userId, data);
  });

export const testProvider = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ id: z.string().max(40) }).parse(input))
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { testProvider: test } = await import("./desk.server");
    return test(context.userId, data.id);
  });

export const saveFees = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        planName: z.string().max(40).optional(),
        monthlyUsd: z.number().optional(),
        tradingFeeBps: z.number().optional(),
        automationFeeUsd: z.number().optional(),
        treasury: z.string().max(64).nullable().optional(),
      })
      .parse(input),
  )
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { saveFees: save } = await import("./desk.server");
    return save(context.userId, data);
  });

export const quoteFee = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
  const { createFeeQuote } = await import("./desk.server");
  return createFeeQuote(context.userId);
});

export const verifyFee = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ reference: z.string().min(4).max(80), signature: z.string().min(32).max(120) }).parse(input),
  )
  .middleware([authMiddleware])
  .handler(async ({ data, context }) => {
    const { verifyFeePayment } = await import("./desk.server");
    return verifyFeePayment(context.userId, data);
  });
