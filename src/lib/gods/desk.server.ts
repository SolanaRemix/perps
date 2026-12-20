import { getSql, type Sql } from "@/lib/db";
import { applyActions, equityOf, planManual, planTick, runBacktest, unrealizedPnl } from "./engine.ts";
import {
  assertPublicAddress,
  fetchPositions,
  loadBundle,
  requestIncrease,
  type Bundle,
} from "./jupiter.server.ts";
import {
  ASSETS,
  LEVERAGE_SOURCE,
  MARKETS,
  STRATEGY_VERSION,
  type Asset,
  type StrategyId,
} from "./markets.ts";
import { liquidationDistance } from "./risk.ts";
import { STRATEGY_CATALOG, strategyName } from "./strategies.ts";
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

const BLOCK_REASON =
  "Live autonomous signing is blocked. Jupiter settles positions from the owner wallet, this deployment has no KMS or HSM, and a browser session cannot sign after you leave. No private key is created or stored. Trade-ticket quotes are unsigned proposals, not fills.";

const g = globalThis as typeof globalThis & {
  __jgChain?: Promise<unknown>;
  __jgTimer?: ReturnType<typeof setInterval>;
  __jgTicks?: number;
  __jgLast?: string;
  __jgNote?: string;
};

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
  };
}

async function audit(sql: Sql, action: string, detail: string): Promise<void> {
  await sql`insert into audit_logs (id, action, detail) values (${nid("audit")}, ${action}, ${detail})`;
}

async function notify(sql: Sql, level: string, title: string, body: string): Promise<void> {
  await sql`insert into notifications (id, level, title, body) values (${nid("note")}, ${level}, ${title}, ${body})`;
}

async function ensureDefaults(sql: Sql): Promise<void> {
  const existing = await sql<{ id: string }>`select id from automation_policies where id = 'desk'`;
  if (!existing.length) {
    const payload = JSON.stringify(DEFAULT_POLICY);
    await sql`insert into automation_policies (id, payload) values ('desk', ${payload}::jsonb)`;
    await sql`insert into risk_profiles (id, payload) values ('desk', ${payload}::jsonb)`;
    await sql`insert into paper_accounts (id, cash_usd, peak_equity) values ('desk', ${DEFAULT_POLICY.paperEquitySeed}, ${DEFAULT_POLICY.paperEquitySeed})`;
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
  const rows = await sql<{ payload: unknown }>`select payload from automation_policies where id = 'desk'`;
  return coercePolicy(rows[0]?.payload ?? DEFAULT_POLICY);
}

async function writePolicy(sql: Sql, policy: Policy): Promise<void> {
  const payload = JSON.stringify(policy);
  await sql`
    insert into automation_policies (id, payload, updated_at)
    values ('desk', ${payload}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;
  await sql`
    insert into risk_profiles (id, payload, updated_at)
    values ('desk', ${payload}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;
  for (const strategy of STRATEGY_CATALOG) {
    await sql`update strategies set enabled = ${policy.strategies[strategy.id]} where id = ${strategy.id}`;
  }
}

async function readBook(sql: Sql): Promise<{ book: BookState; peak: number }> {
  const account = await sql<{ cash_usd: unknown; peak_equity: unknown }>`
    select cash_usd, peak_equity from paper_accounts where id = 'desk'
  `;
  const rows = await sql<Record<string, unknown>>`
    select * from positions where venue = 'paper' and status = 'open' order by opened_at asc
  `;
  const positions: Position[] = rows.map((row) => ({
    id: String(row.id),
    asset: String(row.asset) as Asset,
    side: String(row.side) as Side,
    leverage: num(row.leverage),
    collateralUsd: num(row.collateral_usd),
    sizeUsd: num(row.size_usd),
    entryPrice: num(row.entry_price),
    stopPrice: num(row.stop_price),
    targetPrice: num(row.target_price),
    liquidationPrice: num(row.liquidation_price),
    strategy: String(row.strategy) as StrategyId,
    openedAt: epoch(row.opened_at),
    deadline: num(row.deadline_ms),
    openFeeUsd: num(row.fees_usd),
    idempotencyKey: String(row.idempotency_key ?? ""),
  }));
  return {
    book: { cashUsd: num(account[0]?.cash_usd ?? DEFAULT_POLICY.paperEquitySeed), positions },
    peak: num(account[0]?.peak_equity ?? DEFAULT_POLICY.paperEquitySeed),
  };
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
    where closed_at >= date_trunc('day', now() at time zone 'utc')
  `;
  const week = await sql<{ pnl: unknown }>`
    select coalesce(sum(realized_pnl), 0) as pnl from trade_history
    where closed_at >= now() - interval '7 days'
  `;
  const recent = await sql<{ realized_pnl: unknown }>`
    select realized_pnl from trade_history order by closed_at desc limit 20
  `;
  let streak = 0;
  for (const row of recent) {
    if (num(row.realized_pnl) < 0) streak += 1;
    else break;
  }
  const keys = await sql<{ idempotency_key: string }>`
    select idempotency_key from orders
    where idempotency_key is not null and created_at > now() - interval '1 day'
  `;
  let closes: PriorClose[] = [];
  if (policy.authorizationStartedAt) {
    const rows = await sql<{ asset: string; close_reason: string; closed_at: unknown }>`
      select asset, close_reason, closed_at from trade_history
      where closed_at >= ${policy.authorizationStartedAt}::timestamptz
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

async function persistTick(
  sql: Sql,
  before: BookState,
  after: BookState,
  closed: Awaited<ReturnType<typeof applyActions>>["closed"],
  now: number,
): Promise<void> {
  for (const trade of closed) {
    await sql`
      update positions set
        status = 'closed', closed_at = to_timestamp(${trade.closedAt / 1000}),
        close_reason = ${trade.reason}, realized_pnl = ${trade.realizedPnlUsd},
        mark_price = ${trade.exitPrice}
      where id = ${trade.positionId}
    `;
    await sql`
      insert into trade_history (
        id, position_id, asset, side, strategy, realized_pnl, fees_usd, opened_at, closed_at, close_reason
      ) values (
        ${nid("trade")}, ${trade.positionId}, ${trade.asset}, ${trade.side}, ${trade.strategy},
        ${trade.realizedPnlUsd}, ${trade.feesUsd}, to_timestamp(${trade.openedAt / 1000}),
        to_timestamp(${trade.closedAt / 1000}), ${trade.reason}
      )
    `;
    await sql`
      insert into executions (id, order_id, venue, status, signature, payload)
      values (${nid("exec")}, ${trade.positionId}, 'paper', 'closed_paper', null, ${JSON.stringify({ reason: trade.reason, price: trade.exitPrice })}::jsonb)
    `;
    await notify(
      sql,
      trade.realizedPnlUsd >= 0 ? "info" : "warn",
      `Closed ${trade.asset}`,
      `${trade.reason}. Paper P&L ${trade.realizedPnlUsd.toFixed(2)}. Not an on-chain fill.`,
    );
  }
  for (const position of after.positions) {
    if (before.positions.some((row) => row.id === position.id)) {
      await sql`update positions set mark_price = ${position.entryPrice} where id = ${position.id}`;
      continue;
    }
    const orderId = nid("order");
    await sql`
      insert into orders (id, position_id, kind, status, idempotency_key, payload)
      values (${orderId}, ${position.id}, 'paper_open', 'filled_paper', ${position.idempotencyKey}, ${JSON.stringify(position)}::jsonb)
    `;
    await sql`
      insert into positions (
        id, venue, asset, side, status, leverage, collateral_usd, size_usd, entry_price,
        liquidation_price, stop_price, target_price, strategy, opened_at, fees_usd, deadline_ms, idempotency_key, payload
      ) values (
        ${position.id}, 'paper', ${position.asset}, ${position.side}, 'open', ${position.leverage},
        ${position.collateralUsd}, ${position.sizeUsd}, ${position.entryPrice}, ${position.liquidationPrice},
        ${position.stopPrice}, ${position.targetPrice}, ${position.strategy}, to_timestamp(${position.openedAt / 1000}),
        ${position.openFeeUsd}, ${position.deadline}, ${position.idempotencyKey}, '{}'::jsonb
      )
    `;
    await sql`
      insert into executions (id, order_id, venue, status, signature, payload)
      values (${nid("exec")}, ${orderId}, 'paper', 'filled_paper', null, ${JSON.stringify({ note: "paper fill at Jupiter mark, no signature" })}::jsonb)
    `;
    await notify(
      sql,
      "info",
      `Paper ${position.side} ${position.asset}`,
      `${position.leverage}x · collateral ${position.collateralUsd.toFixed(2)}. Unsigned. Not broadcast.`,
    );
  }
  void now;
}

async function runTick(sql: Sql, bundle: Bundle): Promise<string | null> {
  const now = Date.now();
  const policy = await readPolicy(sql);
  const { book, peak } = await readBook(sql);
  const stats = await contextStats(sql, policy);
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
    peakEquityUsd: peak,
    recentKeys: stats.recentKeys,
    closesThisAuthorization: stats.closes,
  });
  const actions = [];
  for (const action of plan.actions) {
    if (action.type === "close") {
      actions.push(action);
      continue;
    }
    const dup = await sql<{ id: string }>`select id from orders where idempotency_key = ${action.draft.idempotencyKey}`;
    if (!dup.length) actions.push(action);
  }
  const applied = applyActions(book, actions, now);
  await persistTick(sql, book, applied.book, applied.closed, now);
  const equity = equityOf(applied.book, marks);
  const nextPeak = Math.max(peak, equity);
  await sql`
    update paper_accounts set cash_usd = ${applied.book.cashUsd}, peak_equity = ${nextPeak}, updated_at = now()
    where id = 'desk'
  `;
  if (plan.haltReason && policy.engine === "running") {
    await writePolicy(sql, { ...policy, engine: "stopped", haltReason: plan.haltReason });
    await notify(sql, "danger", "Engine halted", plan.haltReason);
    await audit(sql, "halt", plan.haltReason);
  }
  for (const row of plan.assessments) {
    const opened = actions.some(
      (action) =>
        action.type === "open" &&
        action.draft.asset === row.asset &&
        action.draft.strategy === row.strategy,
    );
    const note = plan.notes.find((line) => line.includes(row.asset) && line.includes(row.strategy));
    const decision = opened
      ? "Approved for a paper open."
      : note
        ? note
        : !policy.strategies[row.strategy]
          ? "Strategy is off. Informational only."
          : policy.engine !== "running"
            ? "Engine is stopped. No order."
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
  const headline = plan.notes[0] ?? (plan.haltReason ? plan.haltReason : "Tick complete. No new order.");
  await sql`
    insert into automation_events (id, kind, message, payload)
    values (${nid("event")}, 'tick', ${headline}, ${JSON.stringify({ notes: plan.notes.slice(0, 8) })}::jsonb)
  `;
  await sql`
    insert into system_metrics (id, name, value) values (${nid("metric")}, 'equity', ${equity})
  `;
  await sql`insert into equity_points (equity) values (${equity})`;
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
  g.__jgTicks = (g.__jgTicks ?? 0) + 1;
  g.__jgLast = new Date().toISOString();
  g.__jgNote = headline;
  return headline;
}

export async function tick(origin: string): Promise<void> {
  await enqueue(async () => {
    const sql = await getSql();
    await ensureDefaults(sql);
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
      await runTick(sql, bundle);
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
  const { book, peak } = await readBook(sql);
  const marks = marksFrom(bundle, Date.now());
  let unrealized = 0;
  let locked = 0;
  const positions = book.positions.map((position) => {
    locked += position.collateralUsd;
    const mark = marks[position.asset];
    const price = mark?.ok ? mark.price : null;
    const u = price ? unrealizedPnl(position, price) : null;
    if (u != null) unrealized += u;
    const distance =
      price && price > 0
        ? liquidationDistance(price, position.liquidationPrice, position.side) * 100
        : null;
    return {
      id: position.id,
      asset: position.asset,
      side: position.side,
      leverage: position.leverage,
      collateralUsd: position.collateralUsd,
      sizeUsd: position.sizeUsd,
      entryPrice: position.entryPrice,
      markPrice: price,
      liquidationPrice: position.liquidationPrice,
      stopPrice: position.stopPrice,
      targetPrice: position.targetPrice,
      strategy: strategyName(position.strategy),
      unrealizedUsd: u,
      distancePct: distance,
      openedAt: new Date(position.openedAt).toISOString(),
    };
  });
  const realizedRows = await sql<{ pnl: unknown }>`select coalesce(sum(realized_pnl), 0) as pnl from trade_history`;
  const realized = num(realizedRows[0]?.pnl);
  const equity = book.cashUsd + locked + unrealized;
  const drawdown = peak > 0 ? ((peak - equity) / peak) * 100 : 0;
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
    select id, level, title, body, created_at from notifications order by created_at desc limit 8
  `;
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch'`;
  const address = wallet[0]?.address ?? null;
  const jupiterPositions = address
    ? await fetchPositions(address)
    : { ok: true, detail: "No watch address yet.", rows: [] };
  const series = { SOL: [], ETH: [], BTC: [] } as DeskView["series"];
  for (const asset of ASSETS) {
    const rows = await sql<{ open_time: unknown; close: unknown }>`
      select open_time, close from candles where asset = ${asset} and interval = '15m'
      order by open_time desc limit 80
    `;
    series[asset] = rows
      .map((row) => ({ t: num(row.open_time), c: num(row.close) }))
      .reverse();
  }
  const equityRows = await sql<{ recorded_at: unknown; equity: unknown }>`
    select recorded_at, equity from equity_points order by recorded_at desc limit 80
  `;
  const performance = await sql<{ strategy: string; trades: unknown; wins: unknown; pnl: unknown }>`
    select strategy,
      count(*) as trades,
      coalesce(sum(case when realized_pnl >= 0 then 1 else 0 end), 0) as wins,
      coalesce(sum(realized_pnl), 0) as pnl
    from trade_history group by strategy
  `;
  const proposals = await sql<Record<string, unknown>>`
    select id, status, payload, created_at from orders
    where kind = 'jupiter_increase' order by created_at desc limit 3
  `;
  const backtests = await sql<Record<string, unknown>>`
    select * from backtest_runs order by created_at desc limit 1
  `;
  const backtest = backtests[0];
  const auth = policy.emergency
    ? "Emergency stop. Reopening is blocked until you clear it."
    : policy.engine === "running"
      ? `Authorized until ${policy.authorizationExpiresAt ? iso(policy.authorizationExpiresAt) : "—"}.`
      : policy.haltReason
        ? `Stopped. ${policy.haltReason}`
        : "Stopped. Nothing will open.";
  return {
    generatedAt: new Date().toISOString(),
    mode: "paper",
    liveExecution: "BLOCKED",
    blockReason: BLOCK_REASON,
    worker: workerStatus(),
    provider: {
      jupiter: bundle.jupiterUp ? "up" : "down",
      candles: bundle.candlesUp ? "up" : "down",
      detail: bundle.detail,
    },
    markets: bundle.markets.map((market) => {
      const ref = market.candles[market.candles.length - 1]?.close ?? null;
      const price = market.stats?.price ?? null;
      let agreement: DeskView["markets"][number]["agreement"] = "down";
      if (price != null && ref != null) {
        agreement = Math.abs(price - ref) / price > 0.02 ? "diverge" : "agree";
      } else if (price != null) agreement = "single";
      return {
        asset: market.spec.asset,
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
      };
    }),
    policy,
    account: {
      cashUsd: book.cashUsd,
      equityUsd: equity,
      lockedUsd: locked,
      unrealizedUsd: unrealized,
      realizedUsd: realized,
      peakUsd: peak,
      drawdownPct: drawdown,
      availableUsd: Math.max(0, policy.collateralLimitUsd - locked),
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
    jupiterPositions,
    series,
    equity: equityRows
      .map((row) => ({ t: epoch(row.recorded_at), e: num(row.equity) }))
      .reverse(),
    performance: performance.map((row) => ({
      strategy: strategyName((row.strategy as StrategyId) ?? "trend"),
      trades: num(row.trades),
      wins: num(row.wins),
      pnl: num(row.pnl),
    })),
    proposals: proposals.map((row) => {
      const payload = asObject(row.payload);
      const full = typeof payload.serializedTxBase64 === "string" ? payload.serializedTxBase64 : null;
      return {
        id: String(row.id),
        status: String(row.status),
        detail: String(payload.detail ?? ""),
        txPreview: full ? `${full.slice(0, 18)}…${full.slice(-8)}` : null,
        fullTx: full,
        at: iso(row.created_at),
      };
    }),
    backtest: backtest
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

export async function loadDesk(): Promise<DeskView> {
  ensureWorker();
  try {
    await tick("request");
  } catch {
    /* The desk still renders the last durable state. */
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

export async function savePolicy(patch: {
  strategies?: Partial<Record<StrategyId, boolean>>;
  markets?: Partial<Record<Asset, boolean>>;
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
  reopen?: "off" | "conditional";
}): Promise<DeskView> {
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
    throw new Error("Autopilot leverage above 5x needs advanced authorization and the high-risk phrase.");
  }
  const next: Policy = {
    ...current,
    strategies: { ...current.strategies, ...(patch.strategies ?? {}) },
    markets: { ...current.markets, ...(patch.markets ?? {}) },
    collateralLimitUsd: clamp(patch.collateralLimitUsd ?? current.collateralLimitUsd, 50, 100_000),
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
    reopen: patch.reopen ?? current.reopen,
  };
  if (next.weeklyLossLimitUsd < next.dailyLossLimitUsd) next.weeklyLossLimitUsd = next.dailyLossLimitUsd;
  await writePolicy(sql, next);
  await audit(sql, "policy", `Updated limits. Autopilot cap ${next.leverageLimit}x. Reopen ${next.reopen}.`);
  return loadDesk();
}

export async function startEngine(): Promise<DeskView> {
  const sql = await getSql();
  await ensureDefaults(sql);
  const policy = await readPolicy(sql);
  if (policy.emergency) throw new Error("Clear the emergency stop before starting. It will not reopen by itself.");
  const now = new Date();
  const next: Policy = {
    ...policy,
    engine: "running",
    haltReason: null,
    authorizationStartedAt: now.toISOString(),
    authorizationExpiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
  };
  await writePolicy(sql, next);
  await audit(sql, "start", "Paper engine started for 24 hours. Live signing remains blocked.");
  await notify(sql, "info", "Paper engine on", "New paper risk is allowed inside the saved limits.");
  return loadDesk();
}

export async function stopEngine(): Promise<DeskView> {
  const sql = await getSql();
  const policy = await readPolicy(sql);
  await writePolicy(sql, { ...policy, engine: "stopped" });
  await audit(sql, "stop", "Engine stopped. Protective paper exits still run.");
  return loadDesk();
}

export async function emergencyStop(): Promise<DeskView> {
  const sql = await getSql();
  const policy = await readPolicy(sql);
  await writePolicy(sql, {
    ...policy,
    engine: "stopped",
    emergency: true,
    haltReason: "Emergency shutdown.",
  });
  await audit(sql, "emergency", "Emergency shutdown. Entries and reopens blocked.");
  await notify(sql, "danger", "Emergency stop", "No new paper positions and no reopens. Existing stops still close.");
  return loadDesk();
}

export async function clearEmergency(): Promise<DeskView> {
  const sql = await getSql();
  const policy = await readPolicy(sql);
  await writePolicy(sql, {
    ...policy,
    emergency: false,
    engine: "stopped",
    haltReason: null,
  });
  await audit(sql, "emergency_clear", "Emergency cleared. Engine stays stopped.");
  return loadDesk();
}

export async function flattenPaper(): Promise<DeskView> {
  const sql = await getSql();
  const bundle = await loadBundle(true);
  const { book } = await readBook(sql);
  const marks = marksFrom(bundle, Date.now());
  const actions = book.positions.map((position) => {
    const mark = marks[position.asset];
    if (!mark?.ok) throw new Error(`${position.asset} has no fresh Jupiter mark. Flatten refused.`);
    return { type: "close" as const, positionId: position.id, price: mark.price, reason: "flatten" };
  });
  const applied = applyActions(book, actions, Date.now());
  await persistTick(sql, book, applied.book, applied.closed, Date.now());
  await sql`update paper_accounts set cash_usd = ${applied.book.cashUsd}, updated_at = now() where id = 'desk'`;
  await audit(sql, "flatten", `Closed ${applied.closed.length} paper position(s) at the Jupiter mark.`);
  return loadDesk();
}

export async function setWatchWallet(address: string | null): Promise<DeskView> {
  const sql = await getSql();
  await ensureDefaults(sql);
  if (!address) {
    await sql`delete from wallets where id = 'watch'`;
    await audit(sql, "wallet", "Cleared the watch address.");
    return loadDesk();
  }
  const clean = assertPublicAddress(address);
  await sql`
    insert into wallets (id, kind, address, label)
    values ('watch', 'watch', ${clean}, 'read-only')
    on conflict (id) do update set address = excluded.address
  `;
  await audit(sql, "wallet", `Watching ${clean}. Read-only. No signing authority.`);
  return loadDesk();
}

const proposalHits: number[] = [];

export async function proposeTrade(input: {
  asset: Asset;
  side: Side;
  collateralUsd: number;
  leverage: number;
}): Promise<DeskView> {
  const now = Date.now();
  while (proposalHits.length && now - proposalHits[0] > 60_000) proposalHits.shift();
  if (proposalHits.length >= 8) throw new Error("Too many Jupiter requests. Wait a minute.");
  proposalHits.push(now);
  const sql = await getSql();
  const wallet = await sql<{ address: string }>`select address from wallets where id = 'watch'`;
  if (!wallet[0]) throw new Error("Save a public watch address before requesting a Jupiter proposal.");
  const policy = await readPolicy(sql);
  if (input.leverage > 5 && !policy.highRiskConfirmedAt) {
    throw new Error("Confirm high risk in Settings before requesting leverage above 5x.");
  }
  const spec = MARKETS.find((market) => market.asset === input.asset);
  if (!spec || input.leverage > spec.maxLeverage || input.leverage < spec.minLeverage) {
    throw new Error("Leverage is outside the JLP market range.");
  }
  const result = await requestIncrease({
    asset: input.asset,
    side: input.side,
    collateralUsd: input.collateralUsd,
    leverage: input.leverage,
    slippageBps: policy.maxSlippageBps,
    walletAddress: wallet[0].address,
  });
  const orderId = nid("proposal");
  if (!result.ok) {
    await sql`
      insert into orders (id, kind, status, idempotency_key, payload)
      values (${orderId}, 'jupiter_increase', 'rejected', ${orderId}, ${JSON.stringify({ detail: result.message })}::jsonb)
    `;
    await audit(sql, "proposal_rejected", result.message);
    throw new Error(result.message);
  }
  await sql`
    insert into orders (id, kind, status, idempotency_key, payload)
    values (
      ${orderId}, 'jupiter_increase', 'unsigned_proposal', ${orderId},
      ${JSON.stringify({
        detail: "Unsigned Jupiter transaction. Not broadcast. Not a fill.",
        serializedTxBase64: result.serializedTxBase64,
        quote: result.quote,
        positionPubkey: result.positionPubkey,
      })}::jsonb
    )
  `;
  await sql`
    insert into executions (id, order_id, venue, status, signature, payload)
    values (${nid("exec")}, ${orderId}, 'jupiter', 'proposal_only', null, ${JSON.stringify({ broadcast: false })}::jsonb)
  `;
  await audit(sql, "proposal", `Stored an unsigned ${input.side} ${input.asset} proposal. No signature.`);
  return loadDesk();
}

export async function paperFill(input: {
  asset: Asset;
  side: Side;
  collateralUsd: number;
  leverage: number;
  highRiskPhrase?: string;
}): Promise<DeskView> {
  const sql = await getSql();
  await ensureDefaults(sql);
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
  if (!market?.stats) throw new Error("Jupiter mark is unavailable.");
  const last = market.candles[market.candles.length - 1];
  const { book } = await readBook(sql);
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
  const applied = applyActions(book, [{ type: "open", draft: decision.draft }], Date.now());
  await persistTick(sql, book, applied.book, applied.closed, Date.now());
  const equity = equityOf(applied.book, marksFrom(bundle, Date.now()));
  const peakRow = await sql<{ peak_equity: unknown }>`select peak_equity from paper_accounts where id = 'desk'`;
  const peak = Math.max(num(peakRow[0]?.peak_equity), equity);
  await sql`
    update paper_accounts set cash_usd = ${applied.book.cashUsd}, peak_equity = ${peak}, updated_at = now()
    where id = 'desk'
  `;
  await audit(sql, "paper_fill", `Manual paper ${input.side} ${input.asset} at ${input.leverage}x. Not broadcast.`);
  return loadDesk();
}

export async function runStoredBacktest(asset: Asset, strategy: StrategyId): Promise<DeskView> {
  const sql = await getSql();
  const rows = await sql<{ open_time: unknown; open: unknown; high: unknown; low: unknown; close: unknown; volume: unknown; source: string }>`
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
      ${result.pnl}, ${result.maxDrawdownPct}, ${rows[0]?.source ?? "candles"}
    )
  `;
  await audit(sql, "backtest", `${strategy} on ${asset}: ${result.trades} trades, pnl ${result.pnl.toFixed(2)}. Historical, not live.`);
  return loadDesk();
}
