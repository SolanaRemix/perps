import { a as MARKETS, c as STRATEGY_VERSION, d as strategyName, i as LEVERAGE_SOURCE, l as assessMarket, n as DEFAULT_POLICY, o as PERPS_API, r as HIGH_RISK_PHRASE, s as STRATEGY_CATALOG, t as ASSETS, u as marketOf } from "./types-qup471Sq.mjs";
// node_modules/.nitro/vite/services/ssr/assets/desk.server-BNhGvgVc.js
var _0002_jupiter_gods_default = "create table if not exists users (\n  id text primary key,\n  role text not null default 'operator',\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists wallets (\n  id text primary key,\n  kind text not null,\n  address text not null,\n  label text,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists automation_wallets (\n  id text primary key,\n  address text,\n  status text not null,\n  reason text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists signer_authorizations (\n  id text primary key,\n  status text not null,\n  reason text not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists strategies (\n  id text primary key,\n  name text not null,\n  summary text not null,\n  enabled boolean not null default false\n);\n\ncreate table if not exists strategy_versions (\n  strategy_id text not null,\n  version text not null,\n  created_at timestamptz not null default now(),\n  primary key (strategy_id, version)\n);\n\ncreate table if not exists market_snapshots (\n  id bigserial primary key,\n  asset text not null,\n  source text not null,\n  price numeric not null,\n  price_change_24h numeric,\n  high_24h numeric,\n  low_24h numeric,\n  volume numeric,\n  observed_at timestamptz not null default now()\n);\n\ncreate index if not exists market_snapshots_asset_time_idx\n  on market_snapshots (asset, observed_at desc);\n\ncreate table if not exists candles (\n  asset text not null,\n  interval text not null,\n  open_time bigint not null,\n  open numeric not null,\n  high numeric not null,\n  low numeric not null,\n  close numeric not null,\n  volume numeric not null,\n  source text not null,\n  primary key (asset, interval, open_time)\n);\n\ncreate table if not exists signals (\n  id text primary key,\n  asset text not null,\n  strategy text not null,\n  side text not null,\n  confidence numeric not null,\n  reason text not null,\n  status text not null,\n  payload jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists signal_evaluations (\n  id text primary key,\n  signal_id text,\n  decision text not null,\n  reasons jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists risk_profiles (\n  id text primary key,\n  payload jsonb not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists automation_policies (\n  id text primary key,\n  payload jsonb not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists paper_accounts (\n  id text primary key,\n  cash_usd numeric not null,\n  peak_equity numeric not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists positions (\n  id text primary key,\n  venue text not null,\n  asset text not null,\n  side text not null,\n  status text not null,\n  leverage numeric not null,\n  collateral_usd numeric not null,\n  size_usd numeric not null,\n  entry_price numeric not null,\n  mark_price numeric,\n  liquidation_price numeric,\n  stop_price numeric,\n  target_price numeric,\n  strategy text,\n  opened_at timestamptz not null default now(),\n  closed_at timestamptz,\n  close_reason text,\n  realized_pnl numeric,\n  fees_usd numeric not null default 0,\n  deadline_ms bigint,\n  idempotency_key text,\n  payload jsonb not null default '{}'::jsonb\n);\n\ncreate table if not exists orders (\n  id text primary key,\n  position_id text,\n  kind text not null,\n  status text not null,\n  idempotency_key text unique,\n  payload jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists executions (\n  id text primary key,\n  order_id text,\n  venue text not null,\n  status text not null,\n  signature text,\n  payload jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists trade_history (\n  id text primary key,\n  position_id text not null,\n  asset text not null,\n  side text not null,\n  strategy text,\n  realized_pnl numeric not null,\n  fees_usd numeric not null,\n  opened_at timestamptz not null,\n  closed_at timestamptz not null,\n  close_reason text not null\n);\n\ncreate table if not exists automation_jobs (\n  id text primary key,\n  kind text not null,\n  status text not null,\n  idempotency_key text unique,\n  attempts integer not null default 0,\n  payload jsonb not null default '{}'::jsonb,\n  last_error text,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists automation_events (\n  id text primary key,\n  kind text not null,\n  message text not null,\n  payload jsonb not null default '{}'::jsonb,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists provider_health (\n  provider text primary key,\n  status text not null,\n  detail text,\n  checked_at timestamptz not null default now()\n);\n\ncreate table if not exists notifications (\n  id text primary key,\n  level text not null,\n  title text not null,\n  body text not null,\n  created_at timestamptz not null default now(),\n  read_at timestamptz\n);\n\ncreate table if not exists audit_logs (\n  id text primary key,\n  action text not null,\n  detail text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists system_metrics (\n  id text primary key,\n  name text not null,\n  value numeric not null,\n  recorded_at timestamptz not null default now()\n);\n\ncreate table if not exists equity_points (\n  id bigserial primary key,\n  equity numeric not null,\n  recorded_at timestamptz not null default now()\n);\n\ncreate table if not exists backtest_runs (\n  id text primary key,\n  asset text not null,\n  strategy text not null,\n  trades integer not null,\n  wins integer not null,\n  pnl numeric not null,\n  max_drawdown numeric not null,\n  source text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists engine_lock (\n  id text primary key,\n  owner text not null,\n  expires_at timestamptz not null\n);\n\ninsert into signer_authorizations (id, status, reason)\nvalues (\n  'desk',\n  'BLOCKED',\n  'Live signing is blocked. Jupiter position authority is the owner wallet. No narrowly scoped delegate is configured, and this deployment has no KMS or HSM. Private keys are never created or stored here.'\n)\non conflict (id) do nothing;\n\ninsert into automation_wallets (id, address, status, reason)\nvalues (\n  'desk',\n  null,\n  'BLOCKED',\n  'An automation wallet is not created until a user-authorized external signer exists.'\n)\non conflict (id) do nothing;\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= (async () => {
		const { Pool, types } = await import("../_libs/pg.mjs");
		types.setTypeParser(OID_INT8, Number);
		types.setTypeParser(OID_DATE, identity);
		types.setTypeParser(OID_INTERVAL, identity);
		const pool = new Pool({ connectionString: databaseUrl });
		return toSql(async (text, params) => {
			return (await pool.query(text, params)).rows;
		});
	})().catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({ "/migrations/0002_jupiter_gods.sql": _0002_jupiter_gods_default });
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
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
	if (!policy.markets[req.asset]) reasons.push(`${req.asset} is not an authorized market.`);
	if (!req.markOk) reasons.push("Jupiter mark is down. No new risk.");
	if (!(req.markPrice > 0)) reasons.push("Mark price is missing.");
	if (req.markAgeMs > 45e3) reasons.push("Jupiter mark is stale.");
	if (req.referencePrice == null || req.referenceAgeMs == null) reasons.push("Reference candles are missing. Entries require two sources.");
	else if (req.referenceAgeMs > 27e5) reasons.push("Reference candles are stale.");
	else if (Math.abs(req.markPrice - req.referencePrice) / req.markPrice > .02) reasons.push("Jupiter mark and reference close disagree by more than 2%.");
	if (req.volume24h < policy.minLiquidityUsd) reasons.push("24h Jupiter volume is under the liquidity floor.");
	if (4 > policy.maxSlippageBps) reasons.push("Paper slippage exceeds the slippage cap.");
	if (req.leverage < spec.minLeverage - 1e-9 || req.leverage > spec.maxLeverage + 1e-9) reasons.push(`Leverage must sit inside ${spec.minLeverage}x–${spec.maxLeverage}x for this JLP market.`);
	if (req.mode === "autopilot" && req.leverage > policy.leverageLimit + 1e-9) reasons.push(`Leverage is above the autopilot cap of ${policy.leverageLimit}x.`);
	if (req.leverage > 250 || req.leverage < 1.1) reasons.push("Leverage is outside the venue range.");
	const tight = req.leverage > 5;
	if (tight && !policy.advancedLeverageAuthorized) reasons.push("Leverage above 5x needs advanced authorization.");
	if (tight && !policy.highRiskConfirmedAt) reasons.push("Type the high-risk phrase before using leverage above 5x.");
	if (req.mode === "autopilot" && req.leverage > 10 && !policy.highRiskConfirmedAt) reasons.push("Autopilot will not exceed 10x without the high-risk confirmation.");
	if (!(req.collateralUsd >= 10)) reasons.push("Collateral must be at least $10.");
	const size = req.collateralUsd * req.leverage;
	const fee = openFeeUsd(size);
	if (fee > req.collateralUsd * .05 && !policy.highRiskConfirmedAt) reasons.push("Open fee would consume more than 5% of collateral.");
	if (req.collateralUsd + fee > req.cashUsd + 1e-6) reasons.push("Not enough free paper cash for collateral and the open fee.");
	if (positions.reduce((s, p) => s + p.collateralUsd, 0) + req.collateralUsd > policy.collateralLimitUsd + 1e-6) reasons.push("Collateral limit would be exceeded.");
	if (positions.length >= policy.maxOpenPositions || req.openPositions >= policy.maxOpenPositions) reasons.push("Open-position limit reached.");
	if (positions.some((p) => p.asset === req.asset)) reasons.push("This asset already has a paper position. Conflicting orders are blocked.");
	if (req.assetExposureUsd + size > policy.maxMarketExposureUsd) reasons.push("Market exposure cap would be exceeded.");
	if (req.tradesToday >= policy.maxDailyTrades) reasons.push("Daily trade count reached.");
	const liq = liquidationPrice(req.markPrice, req.leverage, req.side);
	const dist = liquidationDistance(req.markPrice, liq, req.side);
	if (dist < .001) reasons.push("Liquidation distance is inside noise. Refused.");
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
function fillPrice(mark, side) {
	return side === "long" ? mark * 1.0004 : mark * .9996;
}
function unrealizedPnl(position, mark) {
	return (position.side === "long" ? 1 : -1) * ((mark - position.entryPrice) / position.entryPrice) * position.sizeUsd - closeFeeUsd(position.sizeUsd);
}
function equityOf(book, marks) {
	let locked = 0;
	let u = 0;
	for (const p of book.positions) {
		locked += p.collateralUsd;
		const mark = marks[p.asset]?.price;
		u += unrealizedPnl(p, mark && mark > 0 ? mark : p.entryPrice);
	}
	return book.cashUsd + locked + u;
}
function applyActions(book, actions, now, id = () => crypto.randomUUID()) {
	let cash = book.cashUsd;
	const positions = book.positions.map((p) => ({ ...p }));
	const closed = [];
	for (const action of actions) if (action.type === "close") {
		const idx = positions.findIndex((p) => p.id === action.positionId);
		if (idx < 0) continue;
		const p = positions[idx];
		const gross = (p.side === "long" ? 1 : -1) * ((action.price - p.entryPrice) / p.entryPrice) * p.sizeUsd;
		const fee = closeFeeUsd(p.sizeUsd);
		const proceeds = p.collateralUsd + gross - fee;
		cash += proceeds;
		closed.push({
			positionId: p.id,
			asset: p.asset,
			side: p.side,
			strategy: p.strategy,
			entryPrice: p.entryPrice,
			exitPrice: action.price,
			leverage: p.leverage,
			collateralUsd: p.collateralUsd,
			sizeUsd: p.sizeUsd,
			realizedPnlUsd: gross - fee - p.openFeeUsd,
			feesUsd: p.openFeeUsd + fee,
			openedAt: p.openedAt,
			closedAt: now,
			reason: action.reason,
			idempotencyKey: p.idempotencyKey
		});
		positions.splice(idx, 1);
	} else {
		const d = action.draft;
		cash -= d.collateralUsd + d.openFeeUsd;
		positions.push({
			id: id(),
			asset: d.asset,
			side: d.side,
			leverage: d.leverage,
			collateralUsd: d.collateralUsd,
			sizeUsd: d.sizeUsd,
			entryPrice: d.entryPrice,
			stopPrice: d.stopPrice,
			targetPrice: d.targetPrice,
			liquidationPrice: d.liquidationPrice,
			strategy: d.strategy,
			openedAt: now,
			deadline: d.deadline,
			openFeeUsd: d.openFeeUsd,
			idempotencyKey: d.idempotencyKey
		});
	}
	return {
		book: {
			cashUsd: cash,
			positions
		},
		closed
	};
}
function exitReason(p, mark, now) {
	if (p.side === "long") {
		if (mark <= p.liquidationPrice) return "liquidation";
		if (mark <= p.stopPrice) return "stop";
		if (now >= p.deadline) return "max_hold";
		if (mark >= p.targetPrice) return "target";
		return null;
	}
	if (mark >= p.liquidationPrice) return "liquidation";
	if (mark >= p.stopPrice) return "stop";
	if (now >= p.deadline) return "max_hold";
	if (mark <= p.targetPrice) return "target";
	return null;
}
var BLOCK_REOPEN = /* @__PURE__ */ new Set([
	"stop",
	"liquidation",
	"max_hold",
	"emergency",
	"flatten"
]);
function planTick(input) {
	const notes = [];
	const actions = [];
	const assessments = [];
	const closedAssets = /* @__PURE__ */ new Map();
	for (const asset of [
		"SOL",
		"ETH",
		"BTC"
	]) for (const row of assessMarket(input.candles[asset] ?? [])) assessments.push({
		...row,
		asset
	});
	for (const position of input.book.positions) {
		const mark = input.marks[position.asset];
		if (!mark?.ok || !(mark.price > 0) || input.now - mark.observedAt > 18e4) {
			notes.push(`${position.asset} mark unavailable. Position ${position.id} left open.`);
			continue;
		}
		const reason = exitReason(position, mark.price, input.now);
		if (!reason) continue;
		if (input.policy.emergency && reason === "target") {
			notes.push(`${position.asset} target ignored during emergency.`);
			continue;
		}
		actions.push({
			type: "close",
			positionId: position.id,
			price: mark.price,
			reason
		});
		closedAssets.set(position.asset, reason);
	}
	const preview = applyActions(input.book, actions, input.now, () => "preview");
	const realizedToday = input.realizedTodayUsd + preview.closed.reduce((s, t) => s + t.realizedPnlUsd, 0);
	const realizedWeek = input.realizedWeekUsd + preview.closed.reduce((s, t) => s + t.realizedPnlUsd, 0);
	let streak = input.consecutiveLosses;
	for (const t of preview.closed) streak = t.realizedPnlUsd < 0 ? streak + 1 : 0;
	const equity = equityOf(preview.book, input.marks);
	const peak = Math.max(input.peakEquityUsd, equity);
	const drawdown = peak > 0 ? (peak - equity) / peak * 100 : 0;
	let halt = null;
	if (realizedToday <= -input.policy.dailyLossLimitUsd) halt = "Daily loss limit reached.";
	else if (realizedWeek <= -input.policy.weeklyLossLimitUsd) halt = "Weekly loss limit reached.";
	else if (drawdown >= input.policy.maxDrawdownPct) halt = "Drawdown limit reached.";
	else if (streak >= input.policy.maxConsecutiveLosses) halt = "Consecutive-loss limit reached.";
	const authExp = input.policy.authorizationExpiresAt ? Date.parse(input.policy.authorizationExpiresAt) : 0;
	if (input.policy.engine === "running" && authExp > 0 && input.now > authExp) halt = halt ?? "Authorization expired.";
	if (!(!halt && !input.policy.emergency && input.policy.engine === "running" && (authExp === 0 || input.now <= authExp))) {
		if (input.policy.emergency) notes.push("Emergency: entries and reopens are blocked.");
		else if (halt) notes.push(halt);
		else notes.push("Engine is not running. Protective exits still apply.");
		return {
			actions,
			notes,
			haltReason: halt,
			assessments
		};
	}
	const candidates = [];
	for (const row of assessments) {
		if (!row.actionable || row.side === "flat") continue;
		if (!input.policy.markets[row.asset]) continue;
		if (!input.policy.strategies[row.strategy]) continue;
		candidates.push({
			asset: row.asset,
			assessment: row,
			confidence: row.confidence
		});
	}
	candidates.sort((a, b) => b.confidence - a.confidence);
	const taken = new Set(preview.book.positions.map((p) => p.asset));
	let cash = preview.book.cashUsd;
	let opens = 0;
	const keys = new Set(input.recentKeys);
	for (const candidate of candidates) {
		if (opens >= 1) break;
		if (taken.has(candidate.asset)) continue;
		const side = candidate.assessment.side;
		const last = [...input.closesThisAuthorization.filter((c) => c.asset === candidate.asset), ...closedAssets.has(candidate.asset) ? [{
			asset: candidate.asset,
			reason: closedAssets.get(candidate.asset),
			closedAt: input.now
		}] : []].sort((a, b) => b.closedAt - a.closedAt)[0];
		if (last) {
			if (input.policy.reopen === "off") {
				notes.push(`${candidate.asset} reopen is off after ${last.reason}.`);
				continue;
			}
			if (BLOCK_REOPEN.has(last.reason)) {
				notes.push(`${candidate.asset} will not reopen after ${last.reason}.`);
				continue;
			}
		}
		const mark = input.marks[candidate.asset];
		if (!mark) continue;
		const bucket = bucketOf(input.candles[candidate.asset] ?? [], input.now);
		const key = `${candidate.asset}:${candidate.assessment.strategy}:${side}:${bucket}`;
		if (keys.has(key)) {
			notes.push(`Duplicate suppressed ${key}.`);
			continue;
		}
		const leverage = Math.min(input.policy.leverageLimit, input.policy.advancedLeverageAuthorized && input.policy.highRiskConfirmedAt ? 10 : 3);
		const stopPct = candidate.assessment.stopBps / 1e4;
		let size = Math.max(10, Math.min(cash * .004, input.policy.dailyLossLimitUsd * .25)) / Math.max(stopPct, .002);
		let collateral = size / leverage;
		const room = input.policy.collateralLimitUsd - preview.book.positions.reduce((s, p) => s + p.collateralUsd, 0);
		if (collateral > room) {
			collateral = room;
			size = collateral * leverage;
		}
		if (collateral > cash) {
			collateral = Math.max(0, cash - 1);
			size = collateral * leverage;
		}
		const exposure = preview.book.positions.filter((p) => p.asset === candidate.asset).reduce((s, p) => s + p.sizeUsd, 0);
		if (exposure + size > input.policy.maxMarketExposureUsd) {
			size = Math.max(0, input.policy.maxMarketExposureUsd - exposure);
			collateral = size / leverage;
		}
		const decision = reviewEntry(input.policy, {
			asset: candidate.asset,
			side,
			leverage,
			collateralUsd: collateral,
			markPrice: mark.price,
			volume24h: mark.volume24h,
			referencePrice: mark.referencePrice,
			markAgeMs: input.now - mark.observedAt,
			referenceAgeMs: mark.referenceAt == null ? null : input.now - mark.referenceAt,
			markOk: mark.ok,
			cashUsd: cash,
			openPositions: preview.book.positions.length + opens,
			assetExposureUsd: exposure,
			tradesToday: input.tradesToday + opens,
			mode: "autopilot"
		}, preview.book.positions);
		if (!decision.ok) {
			notes.push(`${candidate.asset} ${candidate.assessment.strategy}: ${decision.reasons[0]}`);
			continue;
		}
		const entry = fillPrice(mark.price, side);
		const { stop, target } = stopsFor(entry, side, candidate.assessment.stopBps, candidate.assessment.targetBps);
		const draft = {
			asset: candidate.asset,
			side,
			leverage,
			collateralUsd: collateral,
			sizeUsd: size,
			entryPrice: entry,
			stopPrice: stop,
			targetPrice: target,
			liquidationPrice: liquidationPrice(entry, leverage, side),
			strategy: candidate.assessment.strategy,
			deadline: input.now + candidate.assessment.maxHoldMinutes * 6e4,
			openFeeUsd: openFeeUsd(size),
			idempotencyKey: key,
			slippageBps: 4
		};
		actions.push({
			type: "open",
			draft
		});
		keys.add(key);
		taken.add(candidate.asset);
		cash -= collateral + draft.openFeeUsd;
		opens += 1;
		const dist = liquidationDistance(entry, draft.liquidationPrice, side);
		notes.push(`Open ${side} ${candidate.asset} via ${candidate.assessment.strategy} at ${leverage}x. Liq distance ${(dist * 100).toFixed(2)}%.`);
	}
	return {
		actions,
		notes,
		haltReason: null,
		assessments
	};
}
function bucketOf(candles, now) {
	const last = candles.length ? candles[candles.length - 1].openTime : now;
	return Math.floor(last / 144e5);
}
function planManual(input) {
	const exposure = input.book.positions.filter((p) => p.asset === input.asset).reduce((s, p) => s + p.sizeUsd, 0);
	const decision = reviewEntry({
		...input.policy,
		engine: "running",
		haltReason: null
	}, {
		asset: input.asset,
		side: input.side,
		leverage: input.leverage,
		collateralUsd: input.collateralUsd,
		markPrice: input.mark.price,
		volume24h: input.mark.volume24h,
		referencePrice: input.mark.referencePrice,
		markAgeMs: input.now - input.mark.observedAt,
		referenceAgeMs: input.mark.referenceAt == null ? null : input.now - input.mark.referenceAt,
		markOk: input.mark.ok,
		cashUsd: input.book.cashUsd,
		openPositions: input.book.positions.length,
		assetExposureUsd: exposure,
		tradesToday: input.tradesToday,
		mode: "manual"
	}, input.book.positions);
	if (!decision.ok) return {
		ok: false,
		reasons: decision.reasons
	};
	const entry = fillPrice(input.mark.price, input.side);
	const { stop, target } = stopsFor(entry, input.side, 80, 160);
	const size = input.collateralUsd * input.leverage;
	return {
		ok: true,
		draft: {
			asset: input.asset,
			side: input.side,
			leverage: input.leverage,
			collateralUsd: input.collateralUsd,
			sizeUsd: size,
			entryPrice: entry,
			stopPrice: stop,
			targetPrice: target,
			liquidationPrice: liquidationPrice(entry, input.leverage, input.side),
			strategy: input.strategy ?? "trend",
			deadline: input.now + 144e5,
			openFeeUsd: openFeeUsd(size),
			idempotencyKey: `manual:${input.asset}:${input.side}:${input.now}`,
			slippageBps: 4
		}
	};
}
function runBacktest(input) {
	const policy = {
		...input.policy,
		engine: "running",
		emergency: false,
		haltReason: null,
		markets: {
			SOL: false,
			ETH: false,
			BTC: false,
			[input.asset]: true
		},
		strategies: {
			...input.policy.strategies,
			trend: input.strategies.includes("trend"),
			ema: input.strategies.includes("ema"),
			rsi: input.strategies.includes("rsi"),
			vwap: input.strategies.includes("vwap"),
			momentum: input.strategies.includes("momentum"),
			volume: input.strategies.includes("volume"),
			volatility: input.strategies.includes("volatility"),
			mtf: input.strategies.includes("mtf"),
			ai: input.strategies.includes("ai")
		},
		reopen: "conditional",
		authorizationExpiresAt: null,
		highRiskConfirmedAt: input.policy.highRiskConfirmedAt ?? (/* @__PURE__ */ new Date(0)).toISOString(),
		advancedLeverageAuthorized: true,
		leverageLimit: Math.min(input.policy.leverageLimit, 3)
	};
	let book = {
		cashUsd: policy.paperEquitySeed,
		positions: []
	};
	let peak = policy.paperEquitySeed;
	let maxDd = 0;
	let streak = 0;
	let trades = 0;
	let wins = 0;
	const keys = [];
	const closes = [];
	for (let i = 70; i < input.candles.length; i += 1) {
		const slice = input.candles.slice(0, i + 1);
		const bar = slice[slice.length - 1];
		const mark = {
			price: bar.close,
			volume24h: Math.max(policy.minLiquidityUsd, 1e6),
			observedAt: bar.openTime,
			referencePrice: bar.close,
			referenceAt: bar.openTime,
			ok: true
		};
		const plan = planTick({
			now: bar.openTime,
			policy,
			candles: { [input.asset]: slice },
			marks: { [input.asset]: mark },
			book,
			realizedTodayUsd: 0,
			realizedWeekUsd: 0,
			consecutiveLosses: streak,
			tradesToday: 0,
			peakEquityUsd: peak,
			recentKeys: keys,
			closesThisAuthorization: closes
		});
		if (policy.engine === "stopped") break;
		const applied = applyActions(book, plan.actions, bar.openTime);
		book = applied.book;
		for (const t of applied.closed) {
			trades += 1;
			if (t.realizedPnlUsd >= 0) wins += 1;
			streak = t.realizedPnlUsd < 0 ? streak + 1 : 0;
			closes.push({
				asset: t.asset,
				reason: t.reason,
				closedAt: t.closedAt
			});
		}
		for (const a of plan.actions) if (a.type === "open") keys.push(a.draft.idempotencyKey);
		const eq = equityOf(book, { [input.asset]: mark });
		peak = Math.max(peak, eq);
		const dd = peak > 0 ? (peak - eq) / peak * 100 : 0;
		if (dd > maxDd) maxDd = dd;
		if (plan.haltReason) policy.engine = "stopped";
	}
	const end = input.candles[input.candles.length - 1];
	const flat = applyActions(book, book.positions.map((p) => ({
		type: "close",
		positionId: p.id,
		price: end.close,
		reason: "backtest_end"
	})), end.openTime);
	let pnl = 0;
	for (const t of flat.closed) {
		pnl += t.realizedPnlUsd;
		trades += 1;
		if (t.realizedPnlUsd >= 0) wins += 1;
	}
	const openPnl = flat.book.cashUsd - policy.paperEquitySeed;
	return {
		trades,
		wins,
		pnl: openPnl,
		maxDrawdownPct: maxDd
	};
}
var g$1 = globalThis;
function num$1(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : null;
}
async function readJson(url) {
	const res = await fetch(url, {
		signal: AbortSignal.timeout(8e3),
		headers: { accept: "application/json" }
	});
	if (!res.ok) throw new Error(`${res.status} ${url}`);
	return res.json();
}
async function fetchStats(mint) {
	const body = await readJson(`${PERPS_API}/market-stats?mint=${encodeURIComponent(mint)}`);
	const price = num$1(body.price);
	if (price == null) throw new Error("Jupiter market-stats had no price.");
	return {
		price,
		change24h: num$1(body.priceChange24H) ?? 0,
		high24h: num$1(body.priceHigh24H) ?? price,
		low24h: num$1(body.priceLow24H) ?? price,
		volume24h: num$1(body.volume) ?? 0
	};
}
async function fetchBinance(symbol) {
	const body = await readJson(`https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=15m&limit=120`);
	if (!Array.isArray(body) || body.length < 60) return null;
	return body.map((row) => {
		const r = row;
		return {
			openTime: Number(r[0]),
			open: Number(r[1]),
			high: Number(r[2]),
			low: Number(r[3]),
			close: Number(r[4]),
			volume: Number(r[5])
		};
	});
}
async function fetchCoinbase(product) {
	const body = await readJson(`https://api.exchange.coinbase.com/products/${encodeURIComponent(product)}/candles?granularity=900`);
	if (!Array.isArray(body) || body.length < 60) return null;
	return body.map((row) => {
		const r = row;
		return {
			openTime: Number(r[0]) * 1e3,
			low: Number(r[1]),
			high: Number(r[2]),
			open: Number(r[3]),
			close: Number(r[4]),
			volume: Number(r[5])
		};
	}).sort((a, b) => a.openTime - b.openTime).slice(-120);
}
async function fetchCandles(spec) {
	try {
		const candles = await fetchBinance(spec.binanceSymbol);
		if (candles && candles.length >= 60) return {
			candles,
			source: "binance-15m"
		};
	} catch {}
	const candles = await fetchCoinbase(spec.coinbaseProduct);
	if (!candles || candles.length < 60) throw new Error(`No 15m candles for ${spec.asset}.`);
	return {
		candles,
		source: "coinbase-15m"
	};
}
async function loadBundle(force = false) {
	const now = Date.now();
	if (!force && g$1.__jgBundle && now - g$1.__jgBundle.at < 8e3) return g$1.__jgBundle.bundle;
	const markets = await Promise.all(MARKETS.map(async (spec) => {
		let stats = null;
		let error = null;
		try {
			stats = await fetchStats(spec.mint);
		} catch (err) {
			error = err instanceof Error ? err.message : "Jupiter stats failed";
		}
		let candles = [];
		let candleSource = null;
		try {
			const ref = await fetchCandles(spec);
			candles = ref.candles;
			candleSource = ref.source;
		} catch (err) {
			const message = err instanceof Error ? err.message : "candles failed";
			error = error ? `${error}; ${message}` : message;
		}
		return {
			spec,
			stats,
			candles,
			candleSource,
			error
		};
	}));
	const bundle = {
		markets,
		jupiterUp: markets.some((m) => m.stats != null),
		candlesUp: markets.some((m) => m.candles.length >= 60),
		detail: markets.map((m) => `${m.spec.asset}:${m.stats ? "mark" : "no-mark"}/${m.candleSource ?? "no-candles"}`).join(" · "),
		fetchedAt: now
	};
	g$1.__jgBundle = {
		at: now,
		bundle
	};
	return bundle;
}
var BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
function assertPublicAddress(value) {
	const trimmed = value.trim();
	if (/\s/.test(trimmed) || /seed|mnemonic|private/i.test(trimmed)) throw new Error("Paste a public address only. Seed phrases are rejected.");
	if (!BASE58.test(trimmed)) throw new Error("That is not a Solana public address.");
	return trimmed;
}
function usdcAtomic(usd) {
	return Math.max(0, Math.round(usd * 1e6)).toString();
}
async function requestIncrease(input) {
	const body = {
		asset: input.asset,
		inputToken: "USDC",
		inputTokenAmount: usdcAtomic(input.collateralUsd),
		leverage: String(input.leverage),
		maxSlippageBps: String(Math.round(input.slippageBps)),
		side: input.side,
		walletAddress: input.walletAddress
	};
	try {
		const res = await fetch(`${PERPS_API}/positions/increase`, {
			method: "POST",
			signal: AbortSignal.timeout(12e3),
			headers: {
				"content-type": "application/json",
				accept: "application/json"
			},
			body: JSON.stringify(body)
		});
		const payload = await res.json();
		const tx = typeof payload.serializedTxBase64 === "string" ? payload.serializedTxBase64 : "";
		if (!res.ok || !tx) return {
			ok: false,
			message: typeof payload.message === "string" ? payload.message : `Jupiter refused the proposal (${res.status}). Nothing was broadcast.`
		};
		return {
			ok: true,
			quote: payload.quote && typeof payload.quote === "object" ? payload.quote : null,
			serializedTxBase64: tx,
			positionPubkey: typeof payload.positionPubkey === "string" ? payload.positionPubkey : null
		};
	} catch (err) {
		return {
			ok: false,
			message: err instanceof Error ? err.message : "Jupiter request failed"
		};
	}
}
async function fetchPositions(address) {
	try {
		const url = new URL(`${PERPS_API}/positions`);
		url.searchParams.set("walletAddress", address);
		const body = await readJson(url.toString());
		const rows = (Array.isArray(body.dataList) ? body.dataList : []).slice(0, 9).map((row) => {
			const r = row;
			return {
				asset: String(r.asset ?? "—"),
				side: String(r.side ?? "—"),
				sizeUsd: String(r.sizeUsd ?? "—"),
				leverage: String(r.leverage ?? "—"),
				pnl: String(r.pnlAfterFeesUsd ?? r.pnlBeforeFeesUsd ?? "—")
			};
		});
		return {
			ok: true,
			detail: `${rows.length} open Jupiter position${rows.length === 1 ? "" : "s"}.`,
			rows
		};
	} catch (err) {
		return {
			ok: false,
			detail: err instanceof Error ? err.message : "Could not read Jupiter positions.",
			rows: []
		};
	}
}
var BLOCK_REASON = "Live autonomous signing is blocked. Jupiter settles positions from the owner wallet, this deployment has no KMS or HSM, and a browser session cannot sign after you leave. No private key is created or stored. Trade-ticket quotes are unsigned proposals, not fills.";
var g = globalThis;
function enqueue(fn) {
	const run = (g.__jgChain ?? Promise.resolve()).then(fn, fn);
	g.__jgChain = run.then(() => void 0, () => void 0);
	return run;
}
function ensureWorker() {
	if (g.__jgTimer) return;
	g.__jgTimer = setInterval(() => {
		tick("worker").catch(() => void 0);
	}, 15e3);
}
function workerStatus() {
	return {
		running: Boolean(g.__jgTimer),
		lastTickAt: g.__jgLast ?? null,
		tickCount: g.__jgTicks ?? 0,
		lastNote: g.__jgNote ?? null
	};
}
function nid(prefix) {
	return `${prefix}_${crypto.randomUUID()}`;
}
function asObject(value) {
	if (typeof value === "string") return JSON.parse(value);
	if (value && typeof value === "object") return value;
	return {};
}
function num(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : 0;
}
function iso(value) {
	if (value instanceof Date) return value.toISOString();
	if (typeof value === "number") return new Date(value).toISOString();
	if (typeof value === "string" && value) {
		const t = Date.parse(value);
		if (Number.isFinite(t)) return new Date(t).toISOString();
	}
	return (/* @__PURE__ */ new Date()).toISOString();
}
function epoch(value) {
	if (value instanceof Date) return value.getTime();
	if (typeof value === "number") return value < 1e12 ? value * 1e3 : value;
	if (typeof value === "string") return Date.parse(value);
	return Date.now();
}
function coercePolicy(value) {
	const raw = asObject(value);
	return {
		...DEFAULT_POLICY,
		...raw,
		strategies: {
			...DEFAULT_POLICY.strategies,
			...raw.strategies ?? {}
		},
		markets: {
			...DEFAULT_POLICY.markets,
			...raw.markets ?? {}
		}
	};
}
async function audit(sql, action, detail) {
	await sql`insert into audit_logs (id, action, detail) values (${nid("audit")}, ${action}, ${detail})`;
}
async function notify(sql, level, title, body) {
	await sql`insert into notifications (id, level, title, body) values (${nid("note")}, ${level}, ${title}, ${body})`;
}
async function ensureDefaults(sql) {
	if (!(await sql`select id from automation_policies where id = 'desk'`).length) {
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
async function readPolicy(sql) {
	return coercePolicy((await sql`select payload from automation_policies where id = 'desk'`)[0]?.payload ?? DEFAULT_POLICY);
}
async function writePolicy(sql, policy) {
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
	for (const strategy of STRATEGY_CATALOG) await sql`update strategies set enabled = ${policy.strategies[strategy.id]} where id = ${strategy.id}`;
}
async function readBook(sql) {
	const account = await sql`
    select cash_usd, peak_equity from paper_accounts where id = 'desk'
  `;
	const positions = (await sql`
    select * from positions where venue = 'paper' and status = 'open' order by opened_at asc
  `).map((row) => ({
		id: String(row.id),
		asset: String(row.asset),
		side: String(row.side),
		leverage: num(row.leverage),
		collateralUsd: num(row.collateral_usd),
		sizeUsd: num(row.size_usd),
		entryPrice: num(row.entry_price),
		stopPrice: num(row.stop_price),
		targetPrice: num(row.target_price),
		liquidationPrice: num(row.liquidation_price),
		strategy: String(row.strategy),
		openedAt: epoch(row.opened_at),
		deadline: num(row.deadline_ms),
		openFeeUsd: num(row.fees_usd),
		idempotencyKey: String(row.idempotency_key ?? "")
	}));
	return {
		book: {
			cashUsd: num(account[0]?.cash_usd ?? DEFAULT_POLICY.paperEquitySeed),
			positions
		},
		peak: num(account[0]?.peak_equity ?? DEFAULT_POLICY.paperEquitySeed)
	};
}
function marksFrom(bundle, now) {
	const marks = {};
	for (const market of bundle.markets) {
		const last = market.candles[market.candles.length - 1];
		if (!market.stats) {
			marks[market.spec.asset] = {
				price: 0,
				volume24h: 0,
				observedAt: 0,
				referencePrice: last?.close ?? null,
				referenceAt: last?.openTime ?? null,
				ok: false
			};
			continue;
		}
		marks[market.spec.asset] = {
			price: market.stats.price,
			volume24h: market.stats.volume24h,
			observedAt: bundle.fetchedAt || now,
			referencePrice: last?.close ?? null,
			referenceAt: last?.openTime ?? null,
			ok: true
		};
	}
	return marks;
}
async function persistCandles(sql, bundle) {
	const gate = globalThis;
	const writeCandles = !gate.__jgCandleWrite || Date.now() - gate.__jgCandleWrite > 6e4;
	for (const market of bundle.markets) {
		if (market.stats) await sql`
        insert into market_snapshots (asset, source, price, price_change_24h, high_24h, low_24h, volume, observed_at)
        values (
          ${market.spec.asset}, 'jupiter-perps-v2', ${market.stats.price}, ${market.stats.change24h},
          ${market.stats.high24h}, ${market.stats.low24h}, ${market.stats.volume24h}, now()
        )
      `;
		if (!writeCandles || !market.candleSource || market.candles.length === 0) continue;
		const rows = market.candles.slice(-120);
		const values = [];
		const chunks = [];
		rows.forEach((candle, index) => {
			const base = index * 8;
			chunks.push(`($${base + 1}, '15m', $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8})`);
			values.push(market.spec.asset, candle.openTime, candle.open, candle.high, candle.low, candle.close, candle.volume, market.candleSource);
		});
		await sql.query(`insert into candles (asset, interval, open_time, open, high, low, close, volume, source)
       values ${chunks.join(", ")}
       on conflict (asset, interval, open_time) do update
         set close = excluded.close, high = excluded.high, low = excluded.low, volume = excluded.volume, source = excluded.source`, values);
	}
	if (writeCandles) gate.__jgCandleWrite = Date.now();
}
async function contextStats(sql, policy) {
	const day = await sql`
    select coalesce(sum(realized_pnl), 0) as pnl, count(*) as n
    from trade_history
    where closed_at >= date_trunc('day', now() at time zone 'utc')
  `;
	const week = await sql`
    select coalesce(sum(realized_pnl), 0) as pnl from trade_history
    where closed_at >= now() - interval '7 days'
  `;
	const recent = await sql`
    select realized_pnl from trade_history order by closed_at desc limit 20
  `;
	let streak = 0;
	for (const row of recent) if (num(row.realized_pnl) < 0) streak += 1;
	else break;
	const keys = await sql`
    select idempotency_key from orders
    where idempotency_key is not null and created_at > now() - interval '1 day'
  `;
	let closes = [];
	if (policy.authorizationStartedAt) closes = (await sql`
      select asset, close_reason, closed_at from trade_history
      where closed_at >= ${policy.authorizationStartedAt}::timestamptz
    `).map((row) => ({
		asset: row.asset,
		reason: row.close_reason,
		closedAt: epoch(row.closed_at)
	}));
	return {
		realizedTodayUsd: num(day[0]?.pnl),
		realizedWeekUsd: num(week[0]?.pnl),
		tradesToday: num(day[0]?.n),
		consecutiveLosses: streak,
		recentKeys: keys.map((row) => row.idempotency_key),
		closes
	};
}
async function persistTick(sql, before, after, closed, now) {
	for (const trade of closed) {
		await sql`
      update positions set
        status = 'closed', closed_at = to_timestamp(${trade.closedAt / 1e3}),
        close_reason = ${trade.reason}, realized_pnl = ${trade.realizedPnlUsd},
        mark_price = ${trade.exitPrice}
      where id = ${trade.positionId}
    `;
		await sql`
      insert into trade_history (
        id, position_id, asset, side, strategy, realized_pnl, fees_usd, opened_at, closed_at, close_reason
      ) values (
        ${nid("trade")}, ${trade.positionId}, ${trade.asset}, ${trade.side}, ${trade.strategy},
        ${trade.realizedPnlUsd}, ${trade.feesUsd}, to_timestamp(${trade.openedAt / 1e3}),
        to_timestamp(${trade.closedAt / 1e3}), ${trade.reason}
      )
    `;
		await sql`
      insert into executions (id, order_id, venue, status, signature, payload)
      values (${nid("exec")}, ${trade.positionId}, 'paper', 'closed_paper', null, ${JSON.stringify({
			reason: trade.reason,
			price: trade.exitPrice
		})}::jsonb)
    `;
		await notify(sql, trade.realizedPnlUsd >= 0 ? "info" : "warn", `Closed ${trade.asset}`, `${trade.reason}. Paper P&L ${trade.realizedPnlUsd.toFixed(2)}. Not an on-chain fill.`);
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
        ${position.stopPrice}, ${position.targetPrice}, ${position.strategy}, to_timestamp(${position.openedAt / 1e3}),
        ${position.openFeeUsd}, ${position.deadline}, ${position.idempotencyKey}, '{}'::jsonb
      )
    `;
		await sql`
      insert into executions (id, order_id, venue, status, signature, payload)
      values (${nid("exec")}, ${orderId}, 'paper', 'filled_paper', null, ${JSON.stringify({ note: "paper fill at Jupiter mark, no signature" })}::jsonb)
    `;
		await notify(sql, "info", `Paper ${position.side} ${position.asset}`, `${position.leverage}x · collateral ${position.collateralUsd.toFixed(2)}. Unsigned. Not broadcast.`);
	}
}
async function runTick(sql, bundle) {
	const now = Date.now();
	const policy = await readPolicy(sql);
	const { book, peak } = await readBook(sql);
	const stats = await contextStats(sql, policy);
	const candles = {};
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
		closesThisAuthorization: stats.closes
	});
	const actions = [];
	for (const action of plan.actions) {
		if (action.type === "close") {
			actions.push(action);
			continue;
		}
		if (!(await sql`select id from orders where idempotency_key = ${action.draft.idempotencyKey}`).length) actions.push(action);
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
		await writePolicy(sql, {
			...policy,
			engine: "stopped",
			haltReason: plan.haltReason
		});
		await notify(sql, "danger", "Engine halted", plan.haltReason);
		await audit(sql, "halt", plan.haltReason);
	}
	for (const row of plan.assessments) {
		const opened = actions.some((action) => action.type === "open" && action.draft.asset === row.asset && action.draft.strategy === row.strategy);
		const note = plan.notes.find((line) => line.includes(row.asset) && line.includes(row.strategy));
		const decision = opened ? "Approved for a paper open." : note ? note : !policy.strategies[row.strategy] ? "Strategy is off. Informational only." : policy.engine !== "running" ? "Engine is stopped. No order." : "No order.";
		const signalId = `${row.asset}:${row.strategy}`;
		await sql`
      insert into signals (id, asset, strategy, side, confidence, reason, status, payload, created_at)
      values (
        ${signalId}, ${row.asset}, ${row.strategy}, ${row.side}, ${row.confidence}, ${row.reason},
        ${row.actionable ? "actionable" : "watch"}, ${JSON.stringify({
			...row,
			decision
		})}::jsonb, now()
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
	g.__jgLast = (/* @__PURE__ */ new Date()).toISOString();
	g.__jgNote = headline;
	return headline;
}
async function tick(origin) {
	await enqueue(async () => {
		const sql = await getSql();
		await ensureDefaults(sql);
		await sql`
      update automation_jobs set status = 'dead', last_error = 'running job expired', updated_at = now()
      where status = 'running' and updated_at < now() - interval '2 minutes'
    `;
		const owner = `${origin}:${crypto.randomUUID()}`;
		const locked = await sql`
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
			const stamp = globalThis;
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
async function readDesk(sql, bundle) {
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
		const distance = price && price > 0 ? liquidationDistance(price, position.liquidationPrice, position.side) * 100 : null;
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
			openedAt: new Date(position.openedAt).toISOString()
		};
	});
	const realized = num((await sql`select coalesce(sum(realized_pnl), 0) as pnl from trade_history`)[0]?.pnl);
	const equity = book.cashUsd + locked + unrealized;
	const drawdown = peak > 0 ? (peak - equity) / peak * 100 : 0;
	const signals = (await sql`select * from signals order by asset, strategy`).map((row) => {
		const payload = asObject(row.payload);
		return {
			asset: String(row.asset),
			strategy: String(row.strategy),
			name: strategyName(String(row.strategy)),
			version: STRATEGY_VERSION,
			side: String(row.side),
			actionable: String(row.status) === "actionable",
			confidence: num(row.confidence),
			reason: String(row.reason),
			regime: String(payload.regime ?? ""),
			decision: String(payload.decision ?? "")
		};
	});
	const events = await sql`
    select id, message, created_at from automation_events order by created_at desc limit 12
  `;
	const notes = await sql`
    select id, level, title, body, created_at from notifications order by created_at desc limit 8
  `;
	const address = (await sql`select address from wallets where id = 'watch'`)[0]?.address ?? null;
	const jupiterPositions = address ? await fetchPositions(address) : {
		ok: true,
		detail: "No watch address yet.",
		rows: []
	};
	const series = {
		SOL: [],
		ETH: [],
		BTC: []
	};
	for (const asset of ASSETS) series[asset] = (await sql`
      select open_time, close from candles where asset = ${asset} and interval = '15m'
      order by open_time desc limit 80
    `).map((row) => ({
		t: num(row.open_time),
		c: num(row.close)
	})).reverse();
	const equityRows = await sql`
    select recorded_at, equity from equity_points order by recorded_at desc limit 80
  `;
	const performance = await sql`
    select strategy,
      count(*) as trades,
      coalesce(sum(case when realized_pnl >= 0 then 1 else 0 end), 0) as wins,
      coalesce(sum(realized_pnl), 0) as pnl
    from trade_history group by strategy
  `;
	const proposals = await sql`
    select id, status, payload, created_at from orders
    where kind = 'jupiter_increase' order by created_at desc limit 3
  `;
	const backtest = (await sql`
    select * from backtest_runs order by created_at desc limit 1
  `)[0];
	const auth = policy.emergency ? "Emergency stop. Reopening is blocked until you clear it." : policy.engine === "running" ? `Authorized until ${policy.authorizationExpiresAt ? iso(policy.authorizationExpiresAt) : "—"}.` : policy.haltReason ? `Stopped. ${policy.haltReason}` : "Stopped. Nothing will open.";
	return {
		generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		mode: "paper",
		liveExecution: "BLOCKED",
		blockReason: BLOCK_REASON,
		worker: workerStatus(),
		provider: {
			jupiter: bundle.jupiterUp ? "up" : "down",
			candles: bundle.candlesUp ? "up" : "down",
			detail: bundle.detail
		},
		markets: bundle.markets.map((market) => {
			const ref = market.candles[market.candles.length - 1]?.close ?? null;
			const price = market.stats?.price ?? null;
			let agreement = "down";
			if (price != null && ref != null) agreement = Math.abs(price - ref) / price > .02 ? "diverge" : "agree";
			else if (price != null) agreement = "single";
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
				agreement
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
			availableUsd: Math.max(0, policy.collateralLimitUsd - locked)
		},
		positions,
		signals,
		events: events.map((row) => ({
			id: row.id,
			message: row.message,
			at: iso(row.created_at)
		})),
		notifications: notes.map((row) => ({
			id: row.id,
			level: row.level,
			title: row.title,
			body: row.body,
			at: iso(row.created_at)
		})),
		wallet: { address },
		jupiterPositions,
		series,
		equity: equityRows.map((row) => ({
			t: epoch(row.recorded_at),
			e: num(row.equity)
		})).reverse(),
		performance: performance.map((row) => ({
			strategy: strategyName(row.strategy ?? "trend"),
			trades: num(row.trades),
			wins: num(row.wins),
			pnl: num(row.pnl)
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
				at: iso(row.created_at)
			};
		}),
		backtest: backtest ? {
			asset: String(backtest.asset),
			strategy: String(backtest.strategy),
			trades: num(backtest.trades),
			wins: num(backtest.wins),
			pnl: num(backtest.pnl),
			maxDrawdownPct: num(backtest.max_drawdown),
			source: String(backtest.source),
			at: iso(backtest.created_at)
		} : null,
		authorization: auth
	};
}
async function loadDesk() {
	ensureWorker();
	try {
		await tick("request");
	} catch {}
	const sql = await getSql();
	await ensureDefaults(sql);
	return readDesk(sql, await loadBundle());
}
function clamp(n, min, max) {
	if (!Number.isFinite(n)) return min;
	return Math.min(max, Math.max(min, n));
}
async function savePolicy(patch) {
	const sql = await getSql();
	await ensureDefaults(sql);
	const current = await readPolicy(sql);
	const leverageLimit = clamp(patch.leverageLimit ?? current.leverageLimit, 1.1, 10);
	let confirmed = current.highRiskConfirmedAt;
	let advanced = patch.advancedLeverageAuthorized ?? current.advancedLeverageAuthorized;
	if (patch.highRiskPhrase) {
		if (patch.highRiskPhrase.trim() !== "AUTHORIZE HIGH LEVERAGE") throw new Error(`High-risk confirmation must match ${HIGH_RISK_PHRASE}.`);
		confirmed = (/* @__PURE__ */ new Date()).toISOString();
		advanced = true;
	}
	if (leverageLimit > 5 && (!advanced || !confirmed)) throw new Error("Autopilot leverage above 5x needs advanced authorization and the high-risk phrase.");
	const next = {
		...current,
		strategies: {
			...current.strategies,
			...patch.strategies ?? {}
		},
		markets: {
			...current.markets,
			...patch.markets ?? {}
		},
		collateralLimitUsd: clamp(patch.collateralLimitUsd ?? current.collateralLimitUsd, 50, 1e5),
		leverageLimit,
		advancedLeverageAuthorized: advanced,
		highRiskConfirmedAt: confirmed,
		dailyLossLimitUsd: clamp(patch.dailyLossLimitUsd ?? current.dailyLossLimitUsd, 10, 1e5),
		weeklyLossLimitUsd: clamp(patch.weeklyLossLimitUsd ?? current.weeklyLossLimitUsd, 10, 5e5),
		maxOpenPositions: Math.round(clamp(patch.maxOpenPositions ?? current.maxOpenPositions, 1, 6)),
		maxMarketExposureUsd: clamp(patch.maxMarketExposureUsd ?? current.maxMarketExposureUsd, 100, 5e6),
		maxDrawdownPct: clamp(patch.maxDrawdownPct ?? current.maxDrawdownPct, 1, 95),
		maxConsecutiveLosses: Math.round(clamp(patch.maxConsecutiveLosses ?? current.maxConsecutiveLosses, 1, 20)),
		maxSlippageBps: Math.round(clamp(patch.maxSlippageBps ?? current.maxSlippageBps, 4, 300)),
		minLiquidityUsd: clamp(patch.minLiquidityUsd ?? current.minLiquidityUsd, 0, 1e12),
		maxDailyTrades: Math.round(clamp(patch.maxDailyTrades ?? current.maxDailyTrades, 1, 100)),
		reopen: patch.reopen ?? current.reopen
	};
	if (next.weeklyLossLimitUsd < next.dailyLossLimitUsd) next.weeklyLossLimitUsd = next.dailyLossLimitUsd;
	await writePolicy(sql, next);
	await audit(sql, "policy", `Updated limits. Autopilot cap ${next.leverageLimit}x. Reopen ${next.reopen}.`);
	return loadDesk();
}
async function startEngine() {
	const sql = await getSql();
	await ensureDefaults(sql);
	const policy = await readPolicy(sql);
	if (policy.emergency) throw new Error("Clear the emergency stop before starting. It will not reopen by itself.");
	const now = /* @__PURE__ */ new Date();
	await writePolicy(sql, {
		...policy,
		engine: "running",
		haltReason: null,
		authorizationStartedAt: now.toISOString(),
		authorizationExpiresAt: new Date(now.getTime() + 864e5).toISOString()
	});
	await audit(sql, "start", "Paper engine started for 24 hours. Live signing remains blocked.");
	await notify(sql, "info", "Paper engine on", "New paper risk is allowed inside the saved limits.");
	return loadDesk();
}
async function stopEngine() {
	const sql = await getSql();
	await writePolicy(sql, {
		...await readPolicy(sql),
		engine: "stopped"
	});
	await audit(sql, "stop", "Engine stopped. Protective paper exits still run.");
	return loadDesk();
}
async function emergencyStop() {
	const sql = await getSql();
	await writePolicy(sql, {
		...await readPolicy(sql),
		engine: "stopped",
		emergency: true,
		haltReason: "Emergency shutdown."
	});
	await audit(sql, "emergency", "Emergency shutdown. Entries and reopens blocked.");
	await notify(sql, "danger", "Emergency stop", "No new paper positions and no reopens. Existing stops still close.");
	return loadDesk();
}
async function clearEmergency() {
	const sql = await getSql();
	await writePolicy(sql, {
		...await readPolicy(sql),
		emergency: false,
		engine: "stopped",
		haltReason: null
	});
	await audit(sql, "emergency_clear", "Emergency cleared. Engine stays stopped.");
	return loadDesk();
}
async function flattenPaper() {
	const sql = await getSql();
	const bundle = await loadBundle(true);
	const { book } = await readBook(sql);
	const marks = marksFrom(bundle, Date.now());
	const applied = applyActions(book, book.positions.map((position) => {
		const mark = marks[position.asset];
		if (!mark?.ok) throw new Error(`${position.asset} has no fresh Jupiter mark. Flatten refused.`);
		return {
			type: "close",
			positionId: position.id,
			price: mark.price,
			reason: "flatten"
		};
	}), Date.now());
	await persistTick(sql, book, applied.book, applied.closed, Date.now());
	await sql`update paper_accounts set cash_usd = ${applied.book.cashUsd}, updated_at = now() where id = 'desk'`;
	await audit(sql, "flatten", `Closed ${applied.closed.length} paper position(s) at the Jupiter mark.`);
	return loadDesk();
}
async function setWatchWallet(address) {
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
var proposalHits = [];
async function proposeTrade(input) {
	const now = Date.now();
	while (proposalHits.length && now - proposalHits[0] > 6e4) proposalHits.shift();
	if (proposalHits.length >= 8) throw new Error("Too many Jupiter requests. Wait a minute.");
	proposalHits.push(now);
	const sql = await getSql();
	const wallet = await sql`select address from wallets where id = 'watch'`;
	if (!wallet[0]) throw new Error("Save a public watch address before requesting a Jupiter proposal.");
	const policy = await readPolicy(sql);
	if (input.leverage > 5 && !policy.highRiskConfirmedAt) throw new Error("Confirm high risk in Settings before requesting leverage above 5x.");
	const spec = MARKETS.find((market) => market.asset === input.asset);
	if (!spec || input.leverage > spec.maxLeverage || input.leverage < spec.minLeverage) throw new Error("Leverage is outside the JLP market range.");
	const result = await requestIncrease({
		asset: input.asset,
		side: input.side,
		collateralUsd: input.collateralUsd,
		leverage: input.leverage,
		slippageBps: policy.maxSlippageBps,
		walletAddress: wallet[0].address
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
		positionPubkey: result.positionPubkey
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
async function paperFill(input) {
	const sql = await getSql();
	await ensureDefaults(sql);
	let policy = await readPolicy(sql);
	if (input.leverage > 5) {
		const phrase = input.highRiskPhrase?.trim();
		if (phrase !== "AUTHORIZE HIGH LEVERAGE" && !policy.highRiskConfirmedAt) throw new Error(`Leverage above 5x requires the phrase ${HIGH_RISK_PHRASE}.`);
		if (phrase === "AUTHORIZE HIGH LEVERAGE" && !policy.highRiskConfirmedAt) {
			policy = {
				...policy,
				highRiskConfirmedAt: (/* @__PURE__ */ new Date()).toISOString(),
				advancedLeverageAuthorized: true
			};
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
			ok: true
		},
		book,
		tradesToday: stats.tradesToday
	});
	if (!decision.ok) throw new Error(decision.reasons.join(" "));
	const applied = applyActions(book, [{
		type: "open",
		draft: decision.draft
	}], Date.now());
	await persistTick(sql, book, applied.book, applied.closed, Date.now());
	const equity = equityOf(applied.book, marksFrom(bundle, Date.now()));
	const peakRow = await sql`select peak_equity from paper_accounts where id = 'desk'`;
	const peak = Math.max(num(peakRow[0]?.peak_equity), equity);
	await sql`
    update paper_accounts set cash_usd = ${applied.book.cashUsd}, peak_equity = ${peak}, updated_at = now()
    where id = 'desk'
  `;
	await audit(sql, "paper_fill", `Manual paper ${input.side} ${input.asset} at ${input.leverage}x. Not broadcast.`);
	return loadDesk();
}
async function runStoredBacktest(asset, strategy) {
	const sql = await getSql();
	const rows = await sql`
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
			volume: num(row.volume)
		})),
		asset,
		strategies: [strategy],
		policy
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
export { clearEmergency, emergencyStop, ensureWorker, flattenPaper, loadDesk, paperFill, proposeTrade, runStoredBacktest, savePolicy, setWatchWallet, startEngine, stopEngine, workerStatus };
