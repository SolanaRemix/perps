import { getSql, type Sql } from "@/lib/db";
import {
  assertNoKeyMaterial,
  assertTradeAuthority,
  claimIdempotency,
  evaluateBreakers,
  planReconciliation,
  resolveVaultSigner,
} from "./authority.ts";
import { planManual, planTick, runBacktest } from "./engine.ts";
import { CUSTODY_DISCLOSURE, LIVE_BLOCK_LABEL, assertSolanaSignature, classifyExecution, usdFromProvider } from "./execution.ts";
import {
  assertPublicAddress,
  checkCoinGecko,
  checkJupiterHealth,
  checkMainnetRpc,
  fetchTrades,
  loadBundle,
  relaySignedTransaction,
  type Bundle,
  type LivePosition,
} from "./jupiter.server.ts";
import { getVenue } from "./venue.ts";
import { inspectTransaction } from "./instruction-policy.ts";
import { ASSETS, LEVERAGE_SOURCE, STRATEGY_VERSION, type Asset, type StrategyId } from "./markets.ts";
import { liquidationDistance } from "./risk.ts";
import { PROVIDER_CATALOG, providerSpec } from "./providers.ts";
import { STRATEGY_CATALOG, strategyName } from "./strategies.ts";
import { currentOperator, inOperator, LOCAL_OPERATOR, withOperator } from "./tenant.ts";
import {
  DEFAULT_POLICY,
  HIGH_RISK_PHRASE,
  type BookState,
  type Candle,
  type DeskView,
  type Mark,
  type Policy,
  type Position,
  type PriorClose,
  type Side,
} from "./types.ts";

const BLOCK_REASON = `${LIVE_BLOCK_LABEL}. No delegated signer, MPC, or KMS/HSM is configured. Autonomous broadcast stays off. Unsigned Jupiter transactions are not positions. A signature is not a fill until mainnet confirms it and the Jupiter position book matches.`;

const g = globalThis as typeof globalThis & {
  __jgChain?: Promise<unknown>;
  __jgTimer?: ReturnType<typeof setInterval>;
  __jgTicks?: number;
  __jgLast?: string;
  __jgNote?: string;
  __jgRpc?: "up" | "down" | "unknown";
  __jgBootOps?: Set<string>;
};

type FeeConfig = {
  planName: string;
  monthlyUsd: number;
  tradingFeeBps: number;
  automationFeeUsd: number;
  treasury: string | null;
  note: string;
};

const DEFAULT_FEE: FeeConfig = {
  planName: "Observe",
  monthlyUsd: 0,
  tradingFeeBps: 0,
  automationFeeUsd: 0,
  treasury: null,
  note: "Platform fees are separate from Jupiter, network, and provider fees. Collateral is never debited for platform fees.",
};

function scopedKey(key: string): string {
  return `${currentOperator()}:${key}`;
}

async function expireUnsigned(sql: Sql): Promise<void> {
  await sql`
    update orders
    set status = 'FAILED',
        payload = jsonb_set(payload, '{detail}', '"Unsigned transaction expired after 30 minutes. It was not broadcast and it is not a fill."'::jsonb)
    where operator_id = ${currentOperator()}
      and status = 'AWAITING_SIGNATURE'
      and created_at < now() - interval '30 minutes'
  `;
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const prev = g.__jgChain ?? Promise.resolve();
  const run = prev.then(fn, fn);
  g.__jgChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function ensureWorker(): void {
  if (g.__jgTimer) return;
  g.__jgTimer = setInterval(() => {
    void tick("worker").catch(() => undefined);
  }, 15_000);
}

export function workerStatus() {
  return {
    running: Boolean(g.__jgTimer),
    lastTickAt: g.__jgLast ?? null,
    tickCount: g.__jgTicks ?? 0,
    lastNote: g.__jgNote ?? null,
  };
}

function nid(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value === "string") return JSON.parse(value) as Record<string, unknown>;
  if (value && typeof value === "object") return value as Record<string, unknown>;
  return {};
}

function num(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "number") return new Date(value).toISOString();
  if (typeof value === "string" && value) {
    const t = Date.parse(value);
    if (Number.isFinite(t)) return new Date(t).toISOString();
  }
  return new Date().toISOString();
}

function epoch(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value < 1e12 ? value * 1000 : value;
  if (typeof value === "string") return Date.parse(value);
  return Date.now();
}

function coercePolicy(value: unknown): Policy {
  const raw = asObject(value) as Partial<Policy>;
  return {
    ...DEFAULT_POLICY,
    ...raw,
    strategies: { ...DEFAULT_POLICY.strategies, ...(raw.strategies ?? {}) },
    markets: { ...DEFAULT_POLICY.markets, ...(raw.markets ?? {}) },
    maxTradingCapitalUsd: num(raw.maxTradingCapitalUsd ?? DEFAULT_POLICY.maxTradingCapitalUsd),
    maxCollateralPerPositionUsd: num(raw.maxCollateralPerPositionUsd ?? DEFAULT_POLICY.maxCollateralPerPositionUsd),
    minLiquidationDistancePct: num(raw.minLiquidationDistancePct ?? DEFAULT_POLICY.minLiquidationDistancePct),
    minConfidence: num(raw.minConfidence ?? DEFAULT_POLICY.minConfidence) || DEFAULT_POLICY.minConfidence,
    cooldownAfterCloseMinutes: num(raw.cooldownAfterCloseMinutes ?? DEFAULT_POLICY.cooldownAfterCloseMinutes),
    cooldownAfterLossMinutes: num(raw.cooldownAfterLossMinutes ?? DEFAULT_POLICY.cooldownAfterLossMinutes),
  };
}

function coerceFee(value: unknown): FeeConfig {
  const raw = asObject(value);
  return {
    planName: typeof raw.planName === "string" ? raw.planName.slice(0, 40) : DEFAULT_FEE.planName,
    monthlyUsd: num(raw.monthlyUsd),
    tradingFeeBps: num(raw.tradingFeeBps),
    automationFeeUsd: num(raw.automationFeeUsd),
    treasury: typeof raw.treasury === "string" && raw.treasury ? raw.treasury : null,
    note: typeof raw.note === "string" ? raw.note : DEFAULT_FEE.note,
  };
}

async function audit(sql: Sql, action: string, detail: string): Promise<void> {
  const op = currentOperator();
  await sql`insert into audit_logs (id, action, detail, operator_id) values (${nid("audit")}, ${action}, ${detail}, ${op})`;
}

async function notify(sql: Sql, level: string, title: string, body: string): Promise<void> {
  const op = currentOperator();
  await sql`insert into notifications (id, level, title, body, operator_id) values (${nid("note")}, ${level}, ${title}, ${body}, ${op})`;
}

function alreadyReconciled(): boolean {
  return g.__jgBootOps?.has(currentOperator()) ?? false;
}

function markReconciled(): void {
  (g.__jgBootOps ??= new Set()).add(currentOperator());
}

async function ensureDefaults(sql: Sql): Promise<void> {
  const op = currentOperator();
  const existing = await sql<{ id: string }>`select id from automation_policies where id = ${op}`;
  if (!existing.length) {
    const payload = JSON.stringify(DEFAULT_POLICY);
    await sql`insert into automation_policies (id, payload) values (${op}, ${payload}::jsonb)`;
    await sql`insert into risk_profiles (id, payload) values (${op}, ${payload}::jsonb)`;
  }
  await sql`
    update positions
    set status = 'void_removed_paper', close_reason = 'paper_trading_removed', closed_at = coalesce(closed_at, now())
    where venue = 'paper' and status = 'open'
  `;
  const fee = await sql`select id from fee_config where id = ${currentOperator()}`;
  if (!fee.length) {
    await sql`insert into fee_config (id, payload) values (${currentOperator()}, ${JSON.stringify(DEFAULT_FEE)}::jsonb)`;
  }
  for (const provider of PROVIDER_CATALOG) {
    const enabled = provider.id === "jupiter" || provider.id === "solana-rpc";
    const status = provider.id === "gemini" ? "blocked" : enabled ? "unknown" : "disabled";
    await sql`
      insert into provider_plugins (id, enabled, status, detail)
      values (${provider.id}, ${enabled}, ${status}, ${provider.description})
      on conflict (id) do nothing
    `;
  }
  for (const strategy of STRATEGY_CATALOG) {
    await sql`
      insert into strategies (id, name, summary, enabled)
      values (${strategy.id}, ${strategy.name}, ${strategy.summary}, false)
      on conflict (id) do update set name = excluded.name, summary = excluded.summary
    `;
    await sql`
      insert into strategy_versions (strategy_id, version)
      values (${strategy.id}, ${STRATEGY_VERSION})
      on conflict (strategy_id, version) do nothing
    `;
  }
}

async function readPolicy(sql: Sql): Promise<Policy> {
  const rows = await sql<{ payload: unknown }>`select payload from automation_policies where id = ${currentOperator()}`;
  return coercePolicy(rows[0]?.payload ?? DEFAULT_POLICY);
}

async function writePolicy(sql: Sql, policy: Policy): Promise<void> {
  const payload = JSON.stringify(policy);
  await sql`
    insert into automation_policies (id, payload, updated_at)
    values (${currentOperator()}, ${payload}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;
  await sql`
    insert into risk_profiles (id, payload, updated_at)
    values (${currentOperator()}, ${payload}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;
  for (const strategy of STRATEGY_CATALOG) {
    await sql`update strategies set enabled = ${policy.strategies[strategy.id]} where id = ${strategy.id}`;
  }
}

async function readFee(sql: Sql): Promise<FeeConfig> {
  const rows = await sql<{ payload: unknown }>`select payload from fee_config where id = ${currentOperator()}`;
  return coerceFee(rows[0]?.payload ?? DEFAULT_FEE);
}

async function pluginEnabled(sql: Sql, id: string): Promise<boolean> {
  const rows = await sql<{ enabled: boolean }>`select enabled from provider_plugins where id = ${id}`;
  if (!rows.length) return id === "jupiter" || id === "solana-rpc";
  return Boolean(rows[0].enabled);
}

function marksFrom(bundle: Bundle, now: number): Partial<Record<Asset, Mark>> {
  const marks: Partial<Record<Asset, Mark>> = {};
  for (const market of bundle.markets) {
    const last = market.candles[market.candles.length - 1];
    if (!market.stats) {
      marks[market.spec.asset] = {
        price: 0,
        volume24h: 0,
        observedAt: 0,
        referencePrice: last?.close ?? null,
        referenceAt: last?.openTime ?? null,
        ok: false,
      };
      continue;
    }
    marks[market.spec.asset] = {
      price: market.stats.price,
      volume24h: market.stats.volume24h,
      observedAt: bundle.fetchedAt || now,
      referencePrice: last?.close ?? null,
      referenceAt: last?.openTime ?? null,
      ok: true,
    };
  }
  return marks;
}

function toPosition(row: LivePosition): Position {
  return {
    id: row.id,
    asset: row.asset,
    side: row.side,
    leverage: row.leverage,
    collateralUsd: row.collateralUsd,
    sizeUsd: row.sizeUsd,
    entryPrice: row.entryPrice,
    stopPrice: row.stopPrice,
    targetPrice: row.targetPrice,
    liquidationPrice: row.liquidationPrice,
    strategy: row.strategy,
    openedAt: row.openedAt,
    deadline: 0,
    openFeeUsd: row.openFeeUsd,
    idempotencyKey: row.idempotencyKey,
  };
}

async function liveBook(sql: Sql, policy: Policy): Promise<{ book: BookState; source: string; live: LivePosition[]; verified: boolean }> {
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  const address = wallet[0]?.address ?? null;
  let live: LivePosition[] = [];
  let verified = false;
  let source = "No watch address. Authorized capital is not a balance, and there is no live position book.";
  if (address) {
    const remote = await getVenue().positions(address);
    if (remote.ok) {
      live = remote.rows;
      verified = true;
      source = remote.detail;
      const before = await sql<{ id: string }>`select id from positions where venue = 'mainnet' and status = 'open' and operator_id = ${currentOperator()}`;
      const plan = planReconciliation(
        before.map((row) => row.id),
        live.map((row) => row.id),
      );
      await syncPositions(sql, live);
      if (plan.changed || !alreadyReconciled()) {
        const detail = `Matched ${plan.matched.length}. Local rows absent on Jupiter ${plan.closedLocal.length}. Remote rows adopted ${plan.remoteOnly.length}. Absence is not booked as realized P&L.`;
        await sql`
          insert into reconciliation_runs (id, matched, closed_local, remote_only, detail, operator_id)
          values (${nid("recon")}, ${plan.matched.length}, ${plan.closedLocal.length}, ${plan.remoteOnly.length}, ${detail}, ${currentOperator()})
        `;
        await audit(sql, "reconcile", detail);
        markReconciled();
      }
    } else {
      source = `Jupiter positions unavailable: ${remote.detail}`;
      if (!alreadyReconciled()) {
        await sql`
          insert into reconciliation_runs (id, matched, closed_local, remote_only, detail, operator_id)
          values (${nid("recon")}, 0, 0, 0, ${"Startup reconciliation blocked. Jupiter positions did not verify, so no local book was rewritten."}, ${currentOperator()})
        `;
        markReconciled();
      }
    }
  }
  if (!address && !alreadyReconciled()) {
    await sql`
      insert into reconciliation_runs (id, matched, closed_local, remote_only, detail, operator_id)
      values (${nid("recon")}, 0, 0, 0, ${"Startup reconciliation has no watch address. No book was invented."}, ${currentOperator()})
    `;
    markReconciled();
  }
  const locked = live.reduce((sum, row) => sum + row.collateralUsd, 0);
  return {
    book: {
      cashUsd: Math.max(0, policy.maxTradingCapitalUsd - locked),
      positions: live.map(toPosition),
    },
    source,
    live,
    verified,
  };
}

async function syncPositions(sql: Sql, rows: LivePosition[]): Promise<void> {
  const op = currentOperator();
  const existing = await sql<{ id: string }>`select id from positions where venue = 'mainnet' and status = 'open' and operator_id = ${op}`;
  const ids = new Set(rows.map((row) => row.id));
  for (const row of existing) {
    if (ids.has(row.id)) continue;
    await sql`
      update positions
      set status = 'closed', close_reason = 'reconciled:absent', closed_at = now()
      where id = ${row.id} and operator_id = ${op}
    `;
  }
  for (const row of rows) {
    await sql`
      insert into positions (
        id, venue, asset, side, status, leverage, collateral_usd, size_usd, entry_price,
        mark_price, liquidation_price, stop_price, target_price, strategy, opened_at, fees_usd,
        deadline_ms, idempotency_key, payload, operator_id
      ) values (
        ${row.id}, 'mainnet', ${row.asset}, ${row.side}, 'open', ${row.leverage},
        ${row.collateralUsd}, ${row.sizeUsd}, ${row.entryPrice}, ${row.markPrice},
        ${row.liquidationPrice}, ${row.stopPrice}, ${row.targetPrice}, ${row.strategy},
        to_timestamp(${row.openedAt / 1000}), ${row.openFeeUsd}, ${0}, ${row.id},
        ${JSON.stringify({ source: "jupiter", tpsl: row.tpsl, pnl: row.pnlUsd })}::jsonb, ${op}
      )
      on conflict (id) do update set
        status = 'open', leverage = excluded.leverage, collateral_usd = excluded.collateral_usd,
        size_usd = excluded.size_usd, mark_price = excluded.mark_price,
        liquidation_price = excluded.liquidation_price, payload = excluded.payload, closed_at = null
      where positions.operator_id = excluded.operator_id
    `;
  }
}

async function persistCandles(sql: Sql, bundle: Bundle): Promise<void> {
  const gate = globalThis as typeof globalThis & { __jgCandleWrite?: number };
  const writeCandles = !gate.__jgCandleWrite || Date.now() - gate.__jgCandleWrite > 60_000;
  for (const market of bundle.markets) {
    if (market.stats) {
      await sql`
        insert into market_snapshots (asset, source, price, price_change_24h, high_24h, low_24h, volume, observed_at)
        values (
          ${market.spec.asset}, 'jupiter-perps-v2', ${market.stats.price}, ${market.stats.change24h},
          ${market.stats.high24h}, ${market.stats.low24h}, ${market.stats.volume24h}, now()
        )
      `;
    }
    if (!writeCandles || !market.candleSource || market.candles.length === 0) continue;
    const rows = market.candles.slice(-120);
    const values: unknown[] = [];
    const chunks: string[] = [];
    rows.forEach((candle, index) => {
      const base = index * 8;
      chunks.push(
        `($${base + 1}, '15m', $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8})`,
      );
      values.push(
        market.spec.asset,
        candle.openTime,
        candle.open,
        candle.high,
        candle.low,
        candle.close,
        candle.volume,
        market.candleSource,
      );
    });
    await sql.query(
      `insert into candles (asset, interval, open_time, open, high, low, close, volume, source)
       values ${chunks.join(", ")}
       on conflict (asset, interval, open_time) do update
         set close = excluded.close, high = excluded.high, low = excluded.low, volume = excluded.volume, source = excluded.source`,
      values,
    );
  }
  if (writeCandles) gate.__jgCandleWrite = Date.now();
}

async function contextStats(sql: Sql, policy: Policy) {
  const day = await sql<{ pnl: unknown; n: unknown }>`
    select coalesce(sum(realized_pnl), 0) as pnl, count(*) as n
    from trade_history
    where close_reason like 'reconciled:%'
      and operator_id = ${currentOperator()}
      and closed_at >= date_trunc('day', now() at time zone 'utc')
  `;
  const week = await sql<{ pnl: unknown }>`
    select coalesce(sum(realized_pnl), 0) as pnl from trade_history
    where close_reason like 'reconciled:%' and operator_id = ${currentOperator()} and closed_at >= now() - interval '7 days'
  `;
  const recent = await sql<{ realized_pnl: unknown }>`
    select realized_pnl from trade_history
    where close_reason like 'reconciled:%' and operator_id = ${currentOperator()}
    order by closed_at desc limit 20
  `;
  let streak = 0;
  for (const row of recent) {
    if (num(row.realized_pnl) < 0) streak += 1;
    else break;
  }
  const keys = await sql<{ idempotency_key: string }>`
    select idempotency_key from orders
    where idempotency_key is not null and operator_id = ${currentOperator()} and created_at > now() - interval '1 day'
  `;
  let closes: PriorClose[] = [];
  if (policy.authorizationStartedAt) {
    const rows = await sql<{ asset: string; close_reason: string; closed_at: unknown }>`
      select asset, close_reason, closed_at from trade_history
      where close_reason like 'reconciled:%' and operator_id = ${currentOperator()} and closed_at >= ${policy.authorizationStartedAt}::timestamptz
    `;
    closes = rows.map((row) => ({
      asset: row.asset as Asset,
      reason: row.close_reason,
      closedAt: epoch(row.closed_at),
    }));
  }
  return {
    realizedTodayUsd: num(day[0]?.pnl),
    realizedWeekUsd: num(week[0]?.pnl),
    tradesToday: num(day[0]?.n),
    consecutiveLosses: streak,
    recentKeys: keys.map((row) => row.idempotency_key),
    closes,
  };
}

async function recordIntent(
  sql: Sql,
  input: {
    kind: string;
    status: string;
    key: string;
    detail: string;
    payload: Record<string, unknown>;
    signature?: string | null;
  },
): Promise<void> {
  const op = currentOperator();
  const id = nid("order");
  await sql`
    insert into orders (id, kind, status, idempotency_key, payload, operator_id)
    values (${id}, ${input.kind}, ${input.status}, ${scopedKey(input.key)}, ${JSON.stringify({ ...input.payload, detail: input.detail })}::jsonb, ${op})
  `;
  await sql`
    insert into executions (id, order_id, venue, status, signature, payload)
    values (
      ${nid("exec")}, ${id}, 'jupiter-mainnet', ${input.status}, ${input.signature ?? null},
      ${JSON.stringify({ broadcast: input.status === "SUBMITTED" || input.status === "EXECUTED" })}::jsonb
    )
  `;
}

async function runTick(sql: Sql, bundle: Bundle): Promise<string | null> {
  const now = Date.now();
  let policy = await readPolicy(sql);
  const { book, live, verified } = await liveBook(sql, policy);
  const unrealized = verified ? live.reduce((sum, row) => sum + (row.pnlUsd ?? 0), 0) : null;
  const stats = await contextStats(sql, policy);
  const breaker = evaluateBreakers({
    verifiedBook: verified,
    emergency: policy.emergency,
    authorizedUsd: policy.maxTradingCapitalUsd,
    allocatedUsd: book.positions.reduce((sum, row) => sum + row.collateralUsd, 0),
    unrealizedUsd: unrealized,
    realizedTodayUsd: stats.realizedTodayUsd,
    dailyLossLimitUsd: policy.dailyLossLimitUsd,
    maxDrawdownPct: policy.maxDrawdownPct,
  });
  if (breaker.trip && breaker.reason && !policy.emergency) {
    policy = { ...policy, engine: "stopped", emergency: true, haltReason: breaker.reason };
    await writePolicy(sql, policy);
    await notify(sql, "danger", "Kill switch", breaker.reason);
    await audit(sql, "kill_switch", breaker.reason);
  }
  const candles: Partial<Record<Asset, Candle[]>> = {};
  for (const market of bundle.markets) candles[market.spec.asset] = market.candles;
  const marks = marksFrom(bundle, now);
  const plan = planTick({
    now,
    policy,
    candles,
    marks,
    book,
    realizedTodayUsd: stats.realizedTodayUsd,
    realizedWeekUsd: stats.realizedWeekUsd,
    consecutiveLosses: stats.consecutiveLosses,
    tradesToday: stats.tradesToday,
    peakEquityUsd: policy.maxTradingCapitalUsd,
    recentKeys: stats.recentKeys,
    closesThisAuthorization: stats.closes,
  });
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  const address = wallet[0]?.address ?? null;
  const jupiterOn = await pluginEnabled(sql, "jupiter");
  let headline = plan.notes[0] ?? (plan.haltReason ? plan.haltReason : "Tick complete. No order.");

  for (const action of plan.actions) {
    if (action.type === "close") {
      const key = `close:${action.positionId}:${action.reason}:${Math.floor(now / 900_000)}`;
      const dup = await sql<{ id: string }>`select id from orders where idempotency_key = ${scopedKey(key)} and operator_id = ${currentOperator()}`;
      if (dup.length) continue;
      await recordIntent(sql, {
        kind: "live_close",
        status: "BLOCKED",
        key,
        detail: `${LIVE_BLOCK_LABEL}. Defensive ${action.reason} for ${action.positionId} was not submitted.`,
        payload: { positionId: action.positionId, reason: action.reason, mark: action.price },
      });
      await notify(sql, "warn", LIVE_BLOCK_LABEL, `Close intent ${action.reason} was not broadcast.`);
      continue;
    }
    const dup = await sql<{ id: string }>`select id from orders where idempotency_key = ${scopedKey(action.draft.idempotencyKey)} and operator_id = ${currentOperator()}`;
    if (dup.length) continue;
    let blocked = `${LIVE_BLOCK_LABEL}. Save a public watch address before a quote can be built.`;
    try {
      assertNoKeyMaterial(process.env);
      const signer = resolveVaultSigner(process.env);
      blocked = `${LIVE_BLOCK_LABEL}. ${signer.reason}`;
    } catch (error) {
      blocked = error instanceof Error ? error.message : LIVE_BLOCK_LABEL;
    }
    const authority = assertTradeAuthority(policy, {
      asset: action.draft.asset,
      leverage: action.draft.leverage,
      collateralUsd: action.draft.collateralUsd,
      mode: "autopilot",
    });
    if (!address || !jupiterOn || authority.length) {
      await recordIntent(sql, {
        kind: "live_intent",
        status: "BLOCKED",
        key: action.draft.idempotencyKey,
        detail: authority[0] ?? blocked,
        payload: { draft: action.draft },
      });
      headline = authority[0] ?? blocked;
      continue;
    }
    const venue = getVenue();
    const built = await venue.increase({
      asset: action.draft.asset,
      side: action.draft.side,
      collateralUsd: action.draft.collateralUsd,
      leverage: action.draft.leverage,
      slippageBps: action.draft.slippageBps,
      walletAddress: address,
    });
    const simulation = built.ok ? await venue.simulate(built.serializedTxBase64) : null;
    await recordIntent(sql, {
      kind: "jupiter_increase",
      status: built.ok && simulation?.passed ? "BLOCKED" : built.ok ? "SIMULATION_FAILED" : "REJECTED",
      key: action.draft.idempotencyKey,
      detail: built.ok
        ? `${LIVE_BLOCK_LABEL}. ${simulation?.detail ?? "Simulation missing."} Autopilot does not sign.`
        : built.message,
      payload: built.ok
        ? {
            serializedTxBase64: built.serializedTxBase64,
            quote: built.quote,
            positionPubkey: built.positionPubkey,
            simulation: simulation?.status ?? "BLOCKED",
            draft: action.draft,
          }
        : { draft: action.draft },
    });
    headline = built.ok ? LIVE_BLOCK_LABEL : built.message;
  }

  if (plan.haltReason && policy.engine === "running") {
    await writePolicy(sql, { ...policy, engine: "stopped", haltReason: plan.haltReason });
    await notify(sql, "danger", "Engine halted", plan.haltReason);
    await audit(sql, "halt", plan.haltReason);
  }

  for (const row of plan.assessments) {
    const intent = plan.actions.some(
      (action) => action.type === "open" && action.draft.asset === row.asset && action.draft.strategy === row.strategy,
    );
    const note = plan.notes.find((line) => line.includes(row.asset) && line.includes(row.strategy));
    const decision = intent
      ? `${LIVE_BLOCK_LABEL}. Risk approved an unsigned intent. Not executed.`
      : note
        ? note
        : !policy.strategies[row.strategy]
          ? "Strategy is off."
          : policy.engine !== "running"
            ? "Engine is stopped."
            : "No order.";
    const signalId = `${row.asset}:${row.strategy}`;
    await sql`
      insert into signals (id, asset, strategy, side, confidence, reason, status, payload, created_at)
      values (
        ${signalId}, ${row.asset}, ${row.strategy}, ${row.side}, ${row.confidence}, ${row.reason},
        ${row.actionable ? "actionable" : "watch"}, ${JSON.stringify({ ...row, decision })}::jsonb, now()
      )
      on conflict (id) do update set
        side = excluded.side, confidence = excluded.confidence, reason = excluded.reason,
        status = excluded.status, payload = excluded.payload, created_at = now()
    `;
    await sql`
      insert into signal_evaluations (id, signal_id, decision, reasons)
      values (${signalId}, ${signalId}, ${decision}, ${JSON.stringify(plan.notes.slice(0, 6))}::jsonb)
      on conflict (id) do update set decision = excluded.decision, reasons = excluded.reasons, created_at = now()
    `;
  }

  await sql`
    insert into automation_events (id, kind, message, payload)
    values (${nid("event")}, 'tick', ${headline}, ${JSON.stringify({ notes: plan.notes.slice(0, 8) })}::jsonb)
  `;
  const allocated = book.positions.reduce((sum, row) => sum + row.collateralUsd, 0);
  await sql`insert into system_metrics (id, name, value) values (${nid("metric")}, 'allocated_usd', ${allocated})`;
  await sql`
    insert into provider_health (provider, status, detail, checked_at)
    values ('jupiter', ${bundle.jupiterUp ? "up" : "down"}, ${bundle.detail}, now())
    on conflict (provider) do update set status = excluded.status, detail = excluded.detail, checked_at = now()
  `;
  await sql`
    insert into provider_health (provider, status, detail, checked_at)
    values ('candles', ${bundle.candlesUp ? "up" : "down"}, ${bundle.detail}, now())
    on conflict (provider) do update set status = excluded.status, detail = excluded.detail, checked_at = now()
  `;
  if (bundle.jupiterUp) {
    await sql`
      update provider_plugins set status = 'verified', detail = ${bundle.detail}, last_ok_at = now(), updated_at = now()
      where id = 'jupiter' and enabled = true
    `;
  }
  g.__jgTicks = (g.__jgTicks ?? 0) + 1;
  g.__jgLast = new Date().toISOString();
  g.__jgNote = headline;
  return headline;
}

export async function tick(origin: string, onlyOperator?: string): Promise<void> {
  await enqueue(async () => {
    const sql = await getSql();
    await sql`
      update automation_jobs set status = 'dead', last_error = 'running job expired', updated_at = now()
      where status = 'running' and updated_at < now() - interval '2 minutes'
    `;
    const owner = `${origin}:${crypto.randomUUID()}`;
    const locked = await sql<{ owner: string }>`
      insert into engine_lock (id, owner, expires_at)
      values ('tick', ${owner}, now() + interval '25 seconds')
      on conflict (id) do update set owner = excluded.owner, expires_at = excluded.expires_at
      where engine_lock.expires_at < now()
      returning owner
    `;
    if (!locked.length || locked[0].owner !== owner) return;
    const jobId = nid("job");
    try {
      await sql`
        insert into automation_jobs (id, kind, status, idempotency_key, attempts, payload)
        values (${jobId}, 'tick', 'running', ${jobId}, 1, ${JSON.stringify({ origin })}::jsonb)
      `;
      const bundle = await loadBundle();
      const stamp = globalThis as typeof globalThis & { __jgBundleStamp?: number };
      if (stamp.__jgBundleStamp !== bundle.fetchedAt) {
        await persistCandles(sql, bundle);
        stamp.__jgBundleStamp = bundle.fetchedAt;
      }
      const listed = onlyOperator
        ? [onlyOperator]
        : (await sql<{ id: string }>`select id from automation_policies`).map((row) => row.id);
      const ids = listed.length ? listed : [LOCAL_OPERATOR];
      for (const id of ids) {
        await withOperator(id, async () => {
          await ensureDefaults(sql);
          await expireUnsigned(sql);
          await runTick(sql, bundle);
        });
      }
      await sql`update automation_jobs set status = 'done', updated_at = now() where id = ${jobId}`;
    } catch (error) {
      const message = error instanceof Error ? error.message : "tick failed";
      await sql`update automation_jobs set status = 'dead', last_error = ${message}, updated_at = now() where id = ${jobId}`;
      await sql`
        insert into provider_health (provider, status, detail, checked_at)
        values ('worker', 'down', ${message}, now())
        on conflict (provider) do update set status = excluded.status, detail = excluded.detail, checked_at = now()
      `;
      throw error;
    } finally {
      await sql`update engine_lock set expires_at = now() where id = 'tick' and owner = ${owner}`;
    }
  });
}

async function readDesk(sql: Sql, bundle: Bundle): Promise<DeskView> {
  const policy = await readPolicy(sql);
  const fee = await readFee(sql);
  const { source, live, verified } = await liveBook(sql, policy);
  const marks = marksFrom(bundle, Date.now());
  let unrealized: number | null = live.length ? 0 : null;
  const positions = live.map((position) => {
    const mark = marks[position.asset]?.ok ? marks[position.asset]!.price : position.markPrice;
    if (position.pnlUsd != null && unrealized != null) unrealized += position.pnlUsd;
    const distance =
      mark && mark > 0 && position.liquidationPrice > 0
        ? liquidationDistance(mark, position.liquidationPrice, position.side) * 100
        : null;
    return {
      id: position.id,
      asset: position.asset,
      side: position.side,
      leverage: position.leverage,
      collateralUsd: position.collateralUsd,
      sizeUsd: position.sizeUsd,
      entryPrice: position.entryPrice,
      markPrice: mark,
      liquidationPrice: position.liquidationPrice,
      stopPrice: position.stopPrice > 0 ? position.stopPrice : null,
      targetPrice: position.targetPrice > 0 ? position.targetPrice : null,
      strategy: "Jupiter position",
      unrealizedUsd: position.pnlUsd,
      distancePct: distance,
      openedAt: new Date(position.openedAt).toISOString(),
      source: "jupiter" as const,
      tpsl: position.tpsl,
    };
  });
  const realizedRows = await sql<{ pnl: unknown }>`
    select coalesce(sum(realized_pnl), 0) as pnl from trade_history where close_reason like 'reconciled:%' and operator_id = ${currentOperator()}
  `;
  const realized = num(realizedRows[0]?.pnl);
  const allocated = positions.reduce((sum, row) => sum + row.collateralUsd, 0);
  const signalRows = await sql<Record<string, unknown>>`select * from signals order by asset, strategy`;
  const signals = signalRows.map((row) => {
    const payload = asObject(row.payload);
    return {
      asset: String(row.asset) as Asset,
      strategy: String(row.strategy) as StrategyId,
      name: strategyName(String(row.strategy) as StrategyId),
      version: STRATEGY_VERSION,
      side: String(row.side) as Side | "flat",
      actionable: String(row.status) === "actionable",
      confidence: num(row.confidence),
      reason: String(row.reason),
      regime: String(payload.regime ?? ""),
      decision: String(payload.decision ?? ""),
    };
  });
  const events = await sql<{ id: string; message: string; created_at: unknown }>`
    select id, message, created_at from automation_events order by created_at desc limit 12
  `;
  const notes = await sql<{ id: string; level: string; title: string; body: string; created_at: unknown }>`
    select id, level, title, body, created_at from notifications where operator_id = ${currentOperator()} order by created_at desc limit 8
  `;
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  const address = wallet[0]?.address ?? null;
  const trades = address ? await fetchTrades(address) : { ok: true, detail: "", rows: [] };
  const series = { SOL: [], ETH: [], BTC: [] } as DeskView["series"];
  for (const asset of ASSETS) {
    const rows = await sql<{ open_time: unknown; close: unknown }>`
      select open_time, close from candles where asset = ${asset} and interval = '15m'
      order by open_time desc limit 80
    `;
    series[asset] = rows.map((row) => ({ t: num(row.open_time), c: num(row.close) })).reverse();
  }
  const executions = await sql<Record<string, unknown>>`
    select id, kind, status, payload, created_at from orders where operator_id = ${currentOperator()}
    order by created_at desc limit 8
  `;
  const backtests = await sql<Record<string, unknown>>`
    select * from backtest_runs order by created_at desc limit 1
  `;
  const backtest = backtests[0];
  const plugins = await sql<{ id: string; enabled: boolean; status: string; detail: string | null }>`
    select id, enabled, status, detail from provider_plugins
  `;
  const ledger = await sql<Record<string, unknown>>`
    select id, status, detail, usd_amount, sol_amount, signature, created_at
    from billing_ledger where operator_id = ${currentOperator()} order by created_at desc limit 6
  `;
  const auth = policy.emergency
    ? "Emergency stop. New entries and reopens are blocked. Clearing it does not start the engine."
    : policy.engine === "running"
      ? `Signals authorized until ${policy.authorizationExpiresAt ? iso(policy.authorizationExpiresAt) : "—"}. Broadcast remains blocked.`
      : policy.haltReason
        ? `Stopped. ${policy.haltReason}`
        : "Stopped. No new risk will be proposed.";
  const loss = Math.min(0, realized) + (verified && unrealized != null ? Math.min(0, unrealized) : 0);
  const drawdownPct =
    verified && policy.maxTradingCapitalUsd > 0 ? (Math.abs(loss) / policy.maxTradingCapitalUsd) * 100 : null;
  const accountLabel = !address
    ? "No watch address yet. Save a public address to read the Jupiter book. This is not an account error."
    : !verified
      ? "Jupiter positions did not answer. Equity is hidden until that read succeeds."
      : live.length
        ? "Open Jupiter collateral plus unrealized P&L. Spot balances are not included."
        : "Jupiter reports no open position. Spot cash was not queried and is not shown.";
  const feeDue = fee.monthlyUsd + fee.automationFeeUsd;
  if (g.__jgRpc !== "up" && g.__jgRpc !== "down") {
    const rpc = await Promise.race([
      checkMainnetRpc(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4_000)),
    ]);
    if (rpc?.ok) g.__jgRpc = "up";
    else if (rpc && /genesis/i.test(rpc.detail)) g.__jgRpc = "down";
  }
  const rpcRow = plugins.find((row) => row.id === "solana-rpc");
  if (rpcRow && g.__jgRpc === "up" && rpcRow.status !== "verified") {
    rpcRow.status = "verified";
    rpcRow.detail = "Genesis matches mainnet-beta.";
    await sql`
      update provider_plugins
      set status = 'verified', detail = ${rpcRow.detail}, last_ok_at = now(), updated_at = now()
      where id = 'solana-rpc'
    `;
  }
  if (rpcRow && g.__jgRpc === "down") {
    rpcRow.status = "down";
  }
  return {
    generatedAt: new Date().toISOString(),
    mode: "mainnet",
    network: "solana-mainnet-beta",
    liveExecution: "BLOCKED",
    blockReason: BLOCK_REASON,
    custody: {
      model: "Non-custodial watch",
      delegatedSigner: "BLOCKED",
      disclosure: CUSTODY_DISCLOSURE,
    },
    worker: workerStatus(),
    provider: {
      jupiter: bundle.jupiterUp ? "up" : "down",
      candles: bundle.candlesUp ? "up" : "down",
      rpc: g.__jgRpc ?? "unknown",
      detail: bundle.detail,
    },
    markets: bundle.markets.map((market) => {
      const ref = market.candles[market.candles.length - 1]?.close ?? null;
      const price = market.stats?.price ?? null;
      let agreement: DeskView["markets"][number]["agreement"] = "down";
      if (price != null && ref != null) agreement = Math.abs(price - ref) / price > 0.02 ? "diverge" : "agree";
      else if (price != null) agreement = "single";
      return {
        asset: market.spec.asset,
        mint: market.spec.mint,
        price,
        change24h: market.stats ? market.stats.change24h : null,
        high24h: market.stats?.high24h ?? null,
        low24h: market.stats?.low24h ?? null,
        volume24h: market.stats?.volume24h ?? null,
        observedAt: market.stats ? new Date(bundle.fetchedAt).toISOString() : null,
        maxLeverage: market.spec.maxLeverage,
        minLeverage: market.spec.minLeverage,
        leverageSource: LEVERAGE_SOURCE,
        referencePrice: ref,
        referenceSource: market.candleSource,
        agreement,
        longLiquidityUsd: market.pool?.longAvailableLiquidity ?? null,
        shortLiquidityUsd: market.pool?.shortAvailableLiquidity ?? null,
        longBorrowPct: market.pool?.longBorrowRatePercent ?? null,
        shortBorrowPct: market.pool?.shortBorrowRatePercent ?? null,
        openFeePercent: market.pool?.openFeePercent ?? null,
        tradeable: price != null && price > 0,
      };
    }),
    policy,
    capital: {
      authorizedUsd: policy.maxTradingCapitalUsd,
      allocatedUsd: allocated,
      availableUsd: Math.max(0, policy.maxTradingCapitalUsd - allocated),
      atRiskUsd: allocated,
      unrealizedUsd: unrealized,
      realizedUsd: realized,
      reservedUsd: allocated,
      drawdownPct,
      account: {
        verified,
        equityUsd: verified && live.length ? allocated + (unrealized ?? 0) : null,
        freeUsd: null,
        label: accountLabel,
      },
      source,
    },
    positions,
    signals,
    events: events.map((row) => ({ id: row.id, message: row.message, at: iso(row.created_at) })),
    notifications: notes.map((row) => ({
      id: row.id,
      level: row.level,
      title: row.title,
      body: row.body,
      at: iso(row.created_at),
    })),
    wallet: { address },
    providerTrades: trades.rows,
    series,
    executions: executions.map((row) => {
      const payload = asObject(row.payload);
      const full = typeof payload.serializedTxBase64 === "string" ? payload.serializedTxBase64 : null;
      const signature = typeof payload.signature === "string" ? payload.signature : null;
      return {
        id: String(row.id),
        status: String(row.status),
        kind: String(row.kind),
        detail: String(payload.detail ?? ""),
        txPreview: full ? `${full.slice(0, 18)}…${full.slice(-8)}` : null,
        fullTx: full,
        signature,
        at: iso(row.created_at),
      };
    }),
    providers: PROVIDER_CATALOG.map((spec) => {
      const row = plugins.find((item) => item.id === spec.id);
      return {
        ...spec,
        enabled: row ? Boolean(row.enabled) : spec.id === "jupiter",
        status: row?.status ?? "unknown",
        detail: row?.detail ?? spec.description,
      };
    }),
    billing: {
      ...fee,
      blocker:
        feeDue <= 0
          ? "No platform fee is configured. Jupiter, network, and provider fees are still separate and are not platform revenue."
          : fee.treasury
            ? null
            : "BLOCKED — treasury address is not configured. Quotes cannot be credited.",
      rows: ledger.map((row) => ({
        id: String(row.id),
        status: String(row.status),
        detail: String(row.detail),
        usd: row.usd_amount == null ? null : num(row.usd_amount),
        sol: row.sol_amount == null ? null : num(row.sol_amount),
        signature: row.signature ? String(row.signature) : null,
        at: iso(row.created_at),
      })),
    },
    study: backtest
      ? {
          asset: String(backtest.asset),
          strategy: String(backtest.strategy),
          trades: num(backtest.trades),
          wins: num(backtest.wins),
          pnl: num(backtest.pnl),
          maxDrawdownPct: num(backtest.max_drawdown),
          source: String(backtest.source),
          at: iso(backtest.created_at),
        }
      : null,
    authorization: auth,
  };
}

export async function loadDesk(operatorId?: string): Promise<DeskView> {
  if (!inOperator()) {
    if (!operatorId) throw new Error("No operator scope.");
    return withOperator(operatorId, () => loadDesk(operatorId));
  }
  ensureWorker();
  try {
    await Promise.race([
      tick("request", currentOperator()),
      new Promise((_, reject) => setTimeout(() => reject(new Error("tick slow")), 12_000)),
    ]);
  } catch {
    /* A slow or failed tick must not leave the screen stuck on "Reading". */
  }
  const sql = await getSql();
  await ensureDefaults(sql);
  const bundle = await loadBundle();
  return readDesk(sql, bundle);
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export async function savePolicy(operatorId: string, patch: {
  strategies?: Partial<Record<StrategyId, boolean>>;
  markets?: Partial<Record<Asset, boolean>>;
  maxTradingCapitalUsd?: number;
  maxCollateralPerPositionUsd?: number;
  collateralLimitUsd?: number;
  leverageLimit?: number;
  advancedLeverageAuthorized?: boolean;
  highRiskPhrase?: string;
  dailyLossLimitUsd?: number;
  weeklyLossLimitUsd?: number;
  maxOpenPositions?: number;
  maxMarketExposureUsd?: number;
  maxDrawdownPct?: number;
  maxConsecutiveLosses?: number;
  maxSlippageBps?: number;
  minLiquidityUsd?: number;
  maxDailyTrades?: number;
  minLiquidationDistancePct?: number;
  minConfidence?: number;
  cooldownAfterCloseMinutes?: number;
  cooldownAfterLossMinutes?: number;
  reopen?: "off" | "conditional";
}): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => savePolicy(operatorId, patch));
  const sql = await getSql();
  await ensureDefaults(sql);
  const current = await readPolicy(sql);
  const leverageLimit = clamp(patch.leverageLimit ?? current.leverageLimit, 1.1, 10);
  let confirmed = current.highRiskConfirmedAt;
  let advanced = patch.advancedLeverageAuthorized ?? current.advancedLeverageAuthorized;
  if (patch.highRiskPhrase) {
    if (patch.highRiskPhrase.trim() !== HIGH_RISK_PHRASE) {
      throw new Error(`High-risk confirmation must match ${HIGH_RISK_PHRASE}.`);
    }
    confirmed = new Date().toISOString();
    advanced = true;
  }
  if (leverageLimit > 5 && (!advanced || !confirmed)) {
    throw new Error("Autopilot leverage above 5x needs the high-risk phrase.");
  }
  const next: Policy = {
    ...current,
    strategies: { ...current.strategies, ...(patch.strategies ?? {}) },
    markets: { ...current.markets, ...(patch.markets ?? {}) },
    maxTradingCapitalUsd: clamp(patch.maxTradingCapitalUsd ?? current.maxTradingCapitalUsd, 50, 1_000_000),
    maxCollateralPerPositionUsd: clamp(
      patch.maxCollateralPerPositionUsd ?? current.maxCollateralPerPositionUsd,
      10,
      1_000_000,
    ),
    collateralLimitUsd: clamp(patch.collateralLimitUsd ?? current.collateralLimitUsd, 50, 1_000_000),
    leverageLimit,
    advancedLeverageAuthorized: advanced,
    highRiskConfirmedAt: confirmed,
    dailyLossLimitUsd: clamp(patch.dailyLossLimitUsd ?? current.dailyLossLimitUsd, 10, 100_000),
    weeklyLossLimitUsd: clamp(patch.weeklyLossLimitUsd ?? current.weeklyLossLimitUsd, 10, 500_000),
    maxOpenPositions: Math.round(clamp(patch.maxOpenPositions ?? current.maxOpenPositions, 1, 6)),
    maxMarketExposureUsd: clamp(patch.maxMarketExposureUsd ?? current.maxMarketExposureUsd, 100, 5_000_000),
    maxDrawdownPct: clamp(patch.maxDrawdownPct ?? current.maxDrawdownPct, 1, 95),
    maxConsecutiveLosses: Math.round(clamp(patch.maxConsecutiveLosses ?? current.maxConsecutiveLosses, 1, 20)),
    maxSlippageBps: Math.round(clamp(patch.maxSlippageBps ?? current.maxSlippageBps, 4, 300)),
    minLiquidityUsd: clamp(patch.minLiquidityUsd ?? current.minLiquidityUsd, 0, 1e12),
    maxDailyTrades: Math.round(clamp(patch.maxDailyTrades ?? current.maxDailyTrades, 1, 100)),
    minLiquidationDistancePct: clamp(
      patch.minLiquidationDistancePct ?? current.minLiquidationDistancePct,
      0.2,
      80,
    ),
    minConfidence: clamp(patch.minConfidence ?? current.minConfidence, 0.35, 0.95),
    cooldownAfterCloseMinutes: Math.round(
      clamp(patch.cooldownAfterCloseMinutes ?? current.cooldownAfterCloseMinutes, 0, 10_080),
    ),
    cooldownAfterLossMinutes: Math.round(
      clamp(patch.cooldownAfterLossMinutes ?? current.cooldownAfterLossMinutes, 0, 10_080),
    ),
    reopen: patch.reopen ?? current.reopen,
  };
  if (next.maxCollateralPerPositionUsd > next.maxTradingCapitalUsd) {
    next.maxCollateralPerPositionUsd = next.maxTradingCapitalUsd;
  }
  if (next.collateralLimitUsd > next.maxTradingCapitalUsd) next.collateralLimitUsd = next.maxTradingCapitalUsd;
  if (next.weeklyLossLimitUsd < next.dailyLossLimitUsd) next.weeklyLossLimitUsd = next.dailyLossLimitUsd;
  await writePolicy(sql, next);
  await audit(
    sql,
    "policy",
    `User capital ${next.maxTradingCapitalUsd}. Autopilot cap ${next.leverageLimit}x. Reopen ${next.reopen}.`,
  );
  return loadDesk();
}

export async function startEngine(operatorId: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => startEngine(operatorId));
  const sql = await getSql();
  await ensureDefaults(sql);
  const policy = await readPolicy(sql);
  if (policy.emergency) throw new Error("Clear the emergency stop before arming. It will not resume by itself.");
  const now = new Date();
  await writePolicy(sql, {
    ...policy,
    engine: "running",
    haltReason: null,
    authorizationStartedAt: now.toISOString(),
    authorizationExpiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
  });
  await audit(sql, "start", "Signal engine armed for 24 hours. Live broadcast remains blocked without a signer.");
  await notify(sql, "info", "Signals armed", "Risk can approve intents. Nothing is broadcast until you sign and mainnet confirms.");
  return loadDesk();
}

export async function stopEngine(operatorId: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => stopEngine(operatorId));
  const sql = await getSql();
  const policy = await readPolicy(sql);
  await writePolicy(sql, { ...policy, engine: "stopped" });
  await audit(sql, "stop", "Signal engine stopped. Open Jupiter positions were not touched.");
  return loadDesk();
}

export async function emergencyStop(operatorId: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => emergencyStop(operatorId));
  const sql = await getSql();
  const policy = await readPolicy(sql);
  await writePolicy(sql, { ...policy, engine: "stopped", emergency: true, haltReason: "Emergency shutdown." });
  await audit(sql, "emergency", "Emergency shutdown. Entries and reopens blocked. No collateral was moved.");
  await notify(sql, "danger", "Emergency stop", "New risk is blocked. Close transactions still need your signature.");
  return loadDesk();
}

export async function clearEmergency(operatorId: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => clearEmergency(operatorId));
  const sql = await getSql();
  const policy = await readPolicy(sql);
  await writePolicy(sql, { ...policy, emergency: false, engine: "stopped", haltReason: null });
  await audit(sql, "emergency_clear", "Emergency cleared. Engine stays stopped.");
  return loadDesk();
}

export async function setWatchWallet(operatorId: string, address: string | null): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => setWatchWallet(operatorId, address));
  const sql = await getSql();
  await ensureDefaults(sql);
  if (!address) {
    await sql`delete from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
    await audit(sql, "wallet", "Cleared the watch address.");
    return loadDesk();
  }
  const clean = assertPublicAddress(address);
  await sql`
    insert into wallets (id, kind, address, label, operator_id)
    values ('watch', 'watch', ${clean}, 'read-only', ${currentOperator()})
    on conflict (operator_id, id) do update set address = excluded.address
  `;
  await audit(sql, "wallet", `Watching ${clean}. Public address only. No signing authority was granted.`);
  return loadDesk();
}

const proposalHits: number[] = [];

function hitLimit(): void {
  const now = Date.now();
  while (proposalHits.length && now - proposalHits[0] > 60_000) proposalHits.shift();
  if (proposalHits.length >= 8) throw new Error("Too many Jupiter requests. Wait a minute.");
  proposalHits.push(now);
}

export async function proposeTrade(operatorId: string, input: {
  asset: Asset;
  side: Side;
  collateralUsd: number;
  leverage: number;
  highRiskPhrase?: string;
}): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => proposeTrade(operatorId, input));
  hitLimit();
  const sql = await getSql();
  await ensureDefaults(sql);
  if (!(await pluginEnabled(sql, "jupiter"))) throw new Error("Jupiter is disabled in your provider list.");
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  if (!wallet[0]) throw new Error("Save a public watch address before requesting a Jupiter transaction.");
  let policy = await readPolicy(sql);
  if (input.leverage > 5) {
    const phrase = input.highRiskPhrase?.trim();
    if (phrase !== HIGH_RISK_PHRASE && !policy.highRiskConfirmedAt) {
      throw new Error(`Leverage above 5x requires the phrase ${HIGH_RISK_PHRASE}.`);
    }
    if (phrase === HIGH_RISK_PHRASE && !policy.highRiskConfirmedAt) {
      policy = { ...policy, highRiskConfirmedAt: new Date().toISOString(), advancedLeverageAuthorized: true };
      await writePolicy(sql, policy);
    }
  }
  const bundle = await loadBundle(true);
  const market = bundle.markets.find((row) => row.spec.asset === input.asset);
  if (!market?.stats) throw new Error("Jupiter mark is unavailable. No transaction was built.");
  const last = market.candles[market.candles.length - 1];
  const { book } = await liveBook(sql, policy);
  const stats = await contextStats(sql, policy);
  const decision = planManual({
    now: Date.now(),
    policy,
    asset: input.asset,
    side: input.side,
    leverage: input.leverage,
    collateralUsd: input.collateralUsd,
    mark: {
      price: market.stats.price,
      volume24h: market.stats.volume24h,
      observedAt: bundle.fetchedAt,
      referencePrice: last?.close ?? null,
      referenceAt: last?.openTime ?? null,
      ok: true,
    },
    book,
    tradesToday: stats.tradesToday,
  });
  if (!decision.ok) throw new Error(decision.reasons.join(" "));
  assertNoKeyMaterial(process.env);
  const signer = resolveVaultSigner(process.env);
  const authority = assertTradeAuthority(policy, { ...input, mode: "manual" });
  if (authority.length) throw new Error(authority.join(" "));
  const minute = Math.floor(Date.now() / 60_000);
  const idempotencyKey = `manual:${input.asset}:${input.side}:${input.collateralUsd}:${input.leverage}:${minute}`;
  const storedKey = scopedKey(idempotencyKey);
  const prior = await sql<{ idempotency_key: string }>`
    select idempotency_key from orders where idempotency_key = ${storedKey} and operator_id = ${currentOperator()}
  `;
  const claim = claimIdempotency(
    prior.map((row) => row.idempotency_key),
    storedKey,
  );
  if (!claim.ok) throw new Error(`${claim.reason} Nothing new was sent to Jupiter.`);
  const venue = getVenue();
  const result = await venue.increase({
    asset: input.asset,
    side: input.side,
    collateralUsd: input.collateralUsd,
    leverage: input.leverage,
    slippageBps: policy.maxSlippageBps,
    walletAddress: wallet[0].address,
  });
  if (!result.ok) {
    await recordIntent(sql, {
      kind: "jupiter_increase",
      status: "REJECTED",
      key: idempotencyKey,
      detail: result.message,
      payload: { asset: input.asset, side: input.side },
    });
    await audit(sql, "proposal_rejected", result.message);
    throw new Error(result.message);
  }
  const quotePrice = result.quote ? usdFromProvider(result.quote.averagePriceUsd, "raw6") : null;
  if (quotePrice && market.stats.price > 0 && Math.abs(quotePrice - market.stats.price) / market.stats.price > 0.03) {
    await recordIntent(sql, {
      kind: "jupiter_increase",
      status: "REJECTED",
      key: `${idempotencyKey}:stale`,
      detail: "Quote price moved more than 3% from the fresh mark. Build was discarded. Not submitted.",
      payload: { quote: result.quote },
    });
    throw new Error("Quote moved more than 3% from the mark. Nothing was submitted.");
  }
  const simulation = await venue.simulate(result.serializedTxBase64);
  const instructions = inspectTransaction(result.serializedTxBase64);
  if (!simulation.passed || simulation.executable || (instructions.hard && !instructions.ok)) {
    await recordIntent(sql, {
      kind: "jupiter_increase",
      status: !instructions.ok && instructions.hard ? "BLOCKED" : simulation.status,
      key: idempotencyKey,
      detail: !instructions.ok && instructions.hard ? instructions.reason : simulation.detail,
      payload: { quote: result.quote, simulation: simulation.status, instructions: instructions.reason },
    });
    throw new Error(!instructions.ok && instructions.hard ? instructions.reason : simulation.detail);
  }
  await recordIntent(sql, {
    kind: "jupiter_increase",
    status: "AWAITING_SIGNATURE",
    key: idempotencyKey,
    detail: `${simulation.detail} ${signer.reason}`,
    payload: {
      serializedTxBase64: result.serializedTxBase64,
      quote: result.quote,
      positionPubkey: result.positionPubkey,
      txMetadata: result.txMetadata,
      simulation: simulation.status,
      asset: input.asset,
      side: input.side,
    },
  });
  await audit(sql, "proposal", `Unsigned ${input.side} ${input.asset} passed simulation. No signature. Not broadcast.`);
  return loadDesk();
}

export async function requestProtect(operatorId: string, input: {
  positionPubkey: string;
  triggerPriceUsd: number;
  requestType: "tp" | "sl";
}): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => requestProtect(operatorId, input));
  hitLimit();
  const sql = await getSql();
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  if (!wallet[0]) throw new Error("A public watch address is required.");
  const built = await getVenue().tpsl({
    walletAddress: wallet[0].address,
    positionPubkey: input.positionPubkey,
    triggerPriceUsd: input.triggerPriceUsd,
    requestType: input.requestType,
  });
  const id = nid("tpsl");
  if (!built.ok) {
    await recordIntent(sql, { kind: "jupiter_tpsl", status: "REJECTED", key: id, detail: built.message, payload: input });
    throw new Error(built.message);
  }
  await recordIntent(sql, {
    kind: "jupiter_tpsl",
    status: "AWAITING_SIGNATURE",
    key: id,
    detail: "Unsigned TP/SL transaction. The request is not active until it is signed, confirmed, and visible on the position.",
    payload: {
      serializedTxBase64: built.serializedTxBase64,
      positionPubkey: input.positionPubkey,
      requestType: input.requestType,
    },
  });
  await audit(sql, "tpsl", `Unsigned ${input.requestType} stored for ${input.positionPubkey}. Not active yet.`);
  return loadDesk();
}

export async function closeLivePosition(operatorId: string, positionPubkey: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => closeLivePosition(operatorId, positionPubkey));
  hitLimit();
  const sql = await getSql();
  const policy = await readPolicy(sql);
  const built = await getVenue().decrease({
    positionPubkey,
    entirePosition: true,
    slippageBps: policy.maxSlippageBps,
  });
  const id = nid("close");
  if (!built.ok) {
    await recordIntent(sql, {
      kind: "jupiter_decrease",
      status: "REJECTED",
      key: id,
      detail: built.message,
      payload: { positionPubkey },
    });
    throw new Error(built.message);
  }
  await recordIntent(sql, {
    kind: "jupiter_decrease",
    status: "AWAITING_SIGNATURE",
    key: id,
    detail: "Unsigned close transaction. The position stays open until this is signed, confirmed, and absent from Jupiter.",
    payload: {
      serializedTxBase64: built.serializedTxBase64,
      positionPubkey: built.positionPubkey ?? positionPubkey,
      quote: built.quote,
    },
  });
  await audit(sql, "close_built", `Unsigned close for ${positionPubkey}. Not submitted.`);
  return loadDesk();
}

export async function closeAllLive(operatorId: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => closeAllLive(operatorId));
  hitLimit();
  const sql = await getSql();
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  if (!wallet[0]) throw new Error("Save a public watch address first. Nothing was closed.");
  const built = await getVenue().closeAll(wallet[0].address);
  const id = nid("closeall");
  if (!built.ok) {
    await recordIntent(sql, { kind: "jupiter_close_all", status: "REJECTED", key: id, detail: built.message, payload: {} });
    throw new Error(built.message);
  }
  await recordIntent(sql, {
    kind: "jupiter_close_all",
    status: "AWAITING_SIGNATURE",
    key: id,
    detail: `${built.txs.length} unsigned close transaction(s). Positions stay open until each is signed and reconciled.`,
    payload: { txs: built.txs, blockhash: built.blockhash, serializedTxBase64: built.txs[0]?.serializedTxBase64 ?? null },
  });
  await audit(sql, "close_all", `Built ${built.txs.length} unsigned close transaction(s). None submitted.`);
  return loadDesk();
}

export async function submitSignature(operatorId: string, input: { orderId: string; signature: string }): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => submitSignature(operatorId, input));
  const signature = assertSolanaSignature(input.signature);
  const sql = await getSql();
  if (!(await pluginEnabled(sql, "solana-rpc"))) {
    throw new Error("Solana RPC is disabled. Confirmation is blocked.");
  }
  const rows = await sql<Record<string, unknown>>`select * from orders where id = ${input.orderId} and operator_id = ${currentOperator()}`;
  const order = rows[0];
  if (!order) throw new Error("Unknown order.");
  const payload = asObject(order.payload);
  const receipt = await getVenue().confirm(signature);
  g.__jgRpc = "up";
  if (!receipt.found) {
    await sql`update orders set status = 'SUBMITTED', payload = ${JSON.stringify({ ...payload, signature, detail: "Submitted. Not confirmed on mainnet yet." })}::jsonb where id = ${input.orderId} and operator_id = ${currentOperator()}`;
    await audit(sql, "submitted", `${signature} not found yet. Not executed.`);
    throw new Error("Signature is not on mainnet yet. Status is SUBMITTED, not executed.");
  }
  if (receipt.err) {
    await sql`update orders set status = 'FAILED', payload = ${JSON.stringify({ ...payload, signature, detail: receipt.err })}::jsonb where id = ${input.orderId} and operator_id = ${currentOperator()}`;
    await audit(sql, "failed", receipt.err);
    throw new Error(`Mainnet transaction failed: ${receipt.err}`);
  }
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch' and operator_id = ${currentOperator()}`;
  const remote = wallet[0] ? await getVenue().positions(wallet[0].address) : { ok: false, detail: "No wallet.", rows: [] };
  const expected = typeof payload.positionPubkey === "string" ? payload.positionPubkey : "";
  const kind = String(order.kind);
  const isClose = kind.includes("decrease") || kind.includes("close");
  const present = remote.ok && expected ? remote.rows.some((row) => row.id === expected) : false;
  const reconciled = remote.ok && (isClose ? !present : present || remote.rows.length > 0);
  const status = classifyExecution({
    riskApproved: true,
    hasSignedTransaction: true,
    signature,
    chainConfirmed: true,
    chainError: false,
    reconciled,
  });
  await sql`update orders set status = ${status}, payload = ${JSON.stringify({ ...payload, signature, detail: status === "EXECUTED" ? "Confirmed and reconciled with Jupiter." : "Confirmed on mainnet. Jupiter position book does not match yet." })}::jsonb where id = ${input.orderId} and operator_id = ${currentOperator()}`;
  await sql`
    insert into executions (id, order_id, venue, status, signature, payload)
    values (${nid("exec")}, ${input.orderId}, 'solana-mainnet', ${status}, ${signature}, ${JSON.stringify({ reconciled })}::jsonb)
  `;
  if (status !== "EXECUTED") {
    await audit(sql, "unreconciled", `${signature} confirmed but not reconciled.`);
    throw new Error("Confirmed on mainnet, but the Jupiter position book does not match yet. Not marked executed.");
  }
  if (remote.ok) await syncPositions(sql, remote.rows);
  if (isClose) {
    const quote = asObject(payload.quote);
    const pnl = usdFromProvider(quote.pnlAfterFeesUsd, "raw6");
    if (pnl != null) {
      await sql`
        insert into trade_history (
          id, position_id, asset, side, strategy, realized_pnl, fees_usd, opened_at, closed_at, close_reason, operator_id
        ) values (
          ${nid("trade")}, ${expected || input.orderId}, ${String(payload.asset ?? "SOL")},
          ${String(payload.side ?? "long")}, 'jupiter', ${pnl}, ${0}, now(), now(), ${"reconciled:decrease"}, ${currentOperator()}
        )
      `;
    }
  }
  await audit(sql, "executed", `${signature} confirmed and reconciled.`);
  await notify(sql, "info", "Executed", "Mainnet confirmation matched the Jupiter position book.");
  return loadDesk();
}

export async function relaySigned(operatorId: string, input: { orderId: string; signedTxBase64: string }): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => relaySigned(operatorId, input));
  const sql = await getSql();
  const rows = await sql<Record<string, unknown>>`select kind from orders where id = ${input.orderId} and operator_id = ${currentOperator()}`;
  if (!rows[0]) throw new Error("Unknown order.");
  const kind = String(rows[0].kind);
  const inspected = inspectTransaction(input.signedTxBase64.trim());
  if (!inspected.ok) {
    await audit(sql, "relay_refused", inspected.reason);
    throw new Error(`${inspected.reason} Nothing was relayed.`);
  }
  const action = kind.includes("decrease") || kind.includes("close")
    ? "decrease-position"
    : kind.includes("tpsl")
      ? "create-tpsl"
      : "increase-position";
  const relayed = await relaySignedTransaction({
    action,
    serializedTxBase64: input.signedTxBase64.trim(),
  });
  if (!relayed.ok) throw new Error(relayed.message);
  await audit(sql, "relay", `Jupiter returned txid ${relayed.txid}. Confirmation still required.`);
  return submitSignature(currentOperator(), { orderId: input.orderId, signature: relayed.txid });
}

export async function setProviderEnabled(operatorId: string, input: { id: string; enabled: boolean }): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => setProviderEnabled(operatorId, input));
  const spec = providerSpec(input.id);
  if (!spec) throw new Error("Unknown provider.");
  const sql = await getSql();
  await ensureDefaults(sql);
  const status = input.enabled ? (spec.id === "gemini" ? "blocked" : "unknown") : "disabled";
  const detail = spec.id === "gemini" && input.enabled
    ? "Enabled, but not connected. Keys are not stored without a KMS."
    : input.enabled
      ? "Enabled. Run the connection test."
      : "Disabled by the operator.";
  await sql`
    insert into provider_plugins (id, enabled, status, detail, updated_at)
    values (${spec.id}, ${input.enabled}, ${status}, ${detail}, now())
    on conflict (id) do update set enabled = excluded.enabled, status = excluded.status, detail = excluded.detail, updated_at = now()
  `;
  await audit(sql, "provider", `${spec.name} ${input.enabled ? "enabled" : "disabled"}.`);
  return loadDesk();
}

export async function testProvider(operatorId: string, id: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => testProvider(operatorId, id));
  const spec = providerSpec(id);
  if (!spec) throw new Error("Unknown provider.");
  const sql = await getSql();
  await ensureDefaults(sql);
  const enabled = await pluginEnabled(sql, id);
  if (!enabled) throw new Error(`${spec.name} is off. Enable it before testing.`);
  let result = { ok: false, detail: "No test." };
  if (id === "jupiter") result = await checkJupiterHealth();
  else if (id === "solana-rpc") {
    result = await checkMainnetRpc();
    g.__jgRpc = result.ok ? "up" : "down";
  } else if (id === "coingecko") result = await checkCoinGecko();
  else {
    await sql`
      update provider_plugins set status = 'blocked', detail = 'Credential vault is blocked. No key was stored.', updated_at = now()
      where id = 'gemini'
    `;
    throw new Error("Gemini stays blocked. This deployment will not store an API key without a KMS.");
  }
  await sql`
    update provider_plugins
    set status = ${result.ok ? "verified" : "failed"}, detail = ${result.detail},
        last_ok_at = case when ${result.ok} then now() else last_ok_at end, updated_at = now()
    where id = ${id}
  `;
  await audit(sql, "provider_test", `${spec.name}: ${result.detail}`);
  if (!result.ok) throw new Error(result.detail);
  return loadDesk();
}

export async function saveFees(operatorId: string, patch: {
  planName?: string;
  monthlyUsd?: number;
  tradingFeeBps?: number;
  automationFeeUsd?: number;
  treasury?: string | null;
}): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => saveFees(operatorId, patch));
  const sql = await getSql();
  await ensureDefaults(sql);
  const current = await readFee(sql);
  let treasury = patch.treasury === undefined ? current.treasury : patch.treasury;
  if (treasury) treasury = assertPublicAddress(treasury);
  const next: FeeConfig = {
    planName: (patch.planName ?? current.planName).slice(0, 40),
    monthlyUsd: clamp(patch.monthlyUsd ?? current.monthlyUsd, 0, 100_000),
    tradingFeeBps: Math.round(clamp(patch.tradingFeeBps ?? current.tradingFeeBps, 0, 100)),
    automationFeeUsd: clamp(patch.automationFeeUsd ?? current.automationFeeUsd, 0, 100_000),
    treasury,
    note: current.note,
  };
  await sql`
    insert into fee_config (id, payload, updated_at) values (${currentOperator()}, ${JSON.stringify(next)}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;
  await audit(sql, "fees", `Fee schedule updated for new quotes only. Trading capital was not changed.`);
  return loadDesk();
}

export async function createFeeQuote(operatorId: string): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => createFeeQuote(operatorId));
  const sql = await getSql();
  const fee = await readFee(sql);
  const usd = fee.monthlyUsd + fee.automationFeeUsd;
  const bundle = await loadBundle();
  const solPrice = bundle.markets.find((row) => row.spec.asset === "SOL")?.stats?.price ?? null;
  const reference = `jg_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  if (!(usd > 0)) {
    await sql`
      insert into billing_ledger (id, kind, status, usd_amount, reference, detail, payload, operator_id)
      values (${nid("bill")}, 'platform_fee', 'NOT_REQUIRED', 0, ${reference},
        'No platform fee is due. This is not Jupiter or network fee revenue.', '{}'::jsonb, ${currentOperator()})
    `;
    return loadDesk();
  }
  if (!solPrice || solPrice <= 0) throw new Error("No fresh Jupiter SOL price. Quote refused.");
  if (!fee.treasury) {
    await sql`
      insert into billing_ledger (id, kind, status, usd_amount, sol_usd_rate, rate_source, rate_at, reference, detail, operator_id)
      values (
        ${nid("bill")}, 'platform_fee', 'BLOCKED', ${usd}, ${solPrice}, 'jupiter-market-stats', now(), ${reference},
        'BLOCKED — treasury is not set. Nothing was credited.', ${currentOperator()}
      )
    `;
    throw new Error("Treasury is not configured. The quote was stored as blocked and was not credited.");
  }
  const sol = usd / solPrice;
  await sql`
    insert into billing_ledger (
      id, kind, status, usd_amount, sol_amount, sol_usd_rate, rate_source, rate_at, reference, detail, payload, operator_id
    ) values (
      ${nid("bill")}, 'platform_fee', 'AWAITING_PAYMENT', ${usd}, ${sol}, ${solPrice}, 'jupiter-market-stats', now(),
      ${reference},
      ${`Pay ${sol.toFixed(6)} SOL to ${fee.treasury}. Reference ${reference}. Not credited until mainnet confirms the transfer.`},
      ${JSON.stringify({ treasury: fee.treasury, lamports: Math.ceil(sol * 1_000_000_000), agreement: fee })}::jsonb,
      ${currentOperator()}
    )
  `;
  await audit(sql, "fee_quote", `SOL quote ${sol} at ${solPrice}. Not paid.`);
  return loadDesk();
}

export async function verifyFeePayment(operatorId: string, input: { reference: string; signature: string }): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => verifyFeePayment(operatorId, input));
  const signature = assertSolanaSignature(input.signature);
  const sql = await getSql();
  if (!(await pluginEnabled(sql, "solana-rpc"))) throw new Error("Solana RPC is disabled.");
  const rows = await sql<Record<string, unknown>>`
    select * from billing_ledger where reference = ${input.reference} and operator_id = ${currentOperator()}
  `;
  const row = rows[0];
  if (!row) throw new Error("Unknown payment reference.");
  if (String(row.status) === "PAID") return loadDesk();
  const payload = asObject(row.payload);
  const treasury = typeof payload.treasury === "string" ? payload.treasury : "";
  const need = num(payload.lamports);
  const receipt = await getVenue().confirm(signature);
  g.__jgRpc = "up";
  if (!receipt.found || receipt.err) {
    await sql`update billing_ledger set status = 'UNCONFIRMED', signature = ${signature}, detail = 'Signature was not a successful mainnet transaction.' where id = ${String(row.id)}`;
    throw new Error("Payment is not a successful mainnet transaction. Nothing was credited.");
  }
  const parsed = await readTransferLamports(signature, treasury);
  if (parsed < need) {
    await sql`update billing_ledger set status = 'UNDERPAID', signature = ${signature}, detail = 'Confirmed, but the SOL transfer does not cover this quote.' where id = ${String(row.id)}`;
    throw new Error("Transaction confirmed, but it did not pay the quoted SOL to the treasury.");
  }
  await sql`
    update billing_ledger set status = 'PAID', signature = ${signature},
      detail = 'Mainnet transfer matched the quote. Platform fee only. Trading collateral was not touched.'
    where id = ${String(row.id)}
  `;
  await audit(sql, "fee_paid", `${signature} paid reference ${input.reference}.`);
  return loadDesk();
}

async function readTransferLamports(signature: string, treasury: string): Promise<number> {
  const res = await fetch("https://api.mainnet-beta.solana.com", {
    method: "POST",
    signal: AbortSignal.timeout(12_000),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getTransaction",
      params: [signature, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 0 }],
    }),
  });
  const body = (await res.json()) as { result?: { transaction?: { message?: { instructions?: unknown[] } } } };
  const instructions = body.result?.transaction?.message?.instructions ?? [];
  let lamports = 0;
  for (const item of instructions) {
    const ix = item as { program?: string; parsed?: { type?: string; info?: { destination?: string; lamports?: number } } };
    if (ix.program === "system" && ix.parsed?.type === "transfer" && ix.parsed.info?.destination === treasury) {
      lamports += Number(ix.parsed.info.lamports ?? 0);
    }
  }
  return lamports;
}

export async function runStoredBacktest(operatorId: string, asset: Asset, strategy: StrategyId): Promise<DeskView> {
  if (!inOperator()) return withOperator(operatorId, () => runStoredBacktest(operatorId, asset, strategy));
  const sql = await getSql();
  const rows = await sql<{
    open_time: unknown;
    open: unknown;
    high: unknown;
    low: unknown;
    close: unknown;
    volume: unknown;
    source: string;
  }>`
    select open_time, open, high, low, close, volume, source from candles
    where asset = ${asset} and interval = '15m' order by open_time asc
  `;
  if (rows.length < 80) throw new Error("Not enough stored 15m candles yet. Open the desk once and try again.");
  const policy = await readPolicy(sql);
  const result = runBacktest({
    candles: rows.map((row) => ({
      openTime: num(row.open_time),
      open: num(row.open),
      high: num(row.high),
      low: num(row.low),
      close: num(row.close),
      volume: num(row.volume),
    })),
    asset,
    strategies: [strategy],
    policy,
  });
  await sql`
    insert into backtest_runs (id, asset, strategy, trades, wins, pnl, max_drawdown, source)
    values (
      ${nid("bt")}, ${asset}, ${strategy}, ${result.trades}, ${result.wins},
      ${result.pnl}, ${result.maxDrawdownPct}, ${`historical-study:${rows[0]?.source ?? "candles"}`}
    )
  `;
  return loadDesk();
}
