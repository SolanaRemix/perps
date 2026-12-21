import { _ as strategyName, a as MARKETS, c as STRATEGY_VERSION, d as liquidationDistance, f as liquidationPrice, g as stopsFor, h as reviewEntry, i as LEVERAGE_SOURCE, l as assessMarket, m as planningPrice, n as DEFAULT_POLICY, o as PERPS_API, p as openFeeUsd, r as HIGH_RISK_PHRASE, s as STRATEGY_CATALOG, t as ASSETS, u as closeFeeUsd } from "./types-CuwfhZyN.mjs";
// node_modules/.nitro/vite/services/ssr/assets/desk.server-BJ_nX67C.js
var _0002_jupiter_gods_default = "create table if not exists users (\n  id text primary key,\n  role text not null default 'operator',\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists wallets (\n  id text primary key,\n  kind text not null,\n  address text not null,\n  label text,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists automation_wallets (\n  id text primary key,\n  address text,\n  status text not null,\n  reason text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists signer_authorizations (\n  id text primary key,\n  status text not null,\n  reason text not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists strategies (\n  id text primary key,\n  name text not null,\n  summary text not null,\n  enabled boolean not null default false\n);\n\ncreate table if not exists strategy_versions (\n  strategy_id text not null,\n  version text not null,\n  created_at timestamptz not null default now(),\n  primary key (strategy_id, version)\n);\n\ncreate table if not exists market_snapshots (\n  id bigserial primary key,\n  asset text not null,\n  source text not null,\n  price numeric not null,\n  price_change_24h numeric,\n  high_24h numeric,\n  low_24h numeric,\n  volume numeric,\n  observed_at timestamptz not null default now()\n);\n\ncreate index if not exists market_snapshots_asset_time_idx\n  on market_snapshots (asset, observed_at desc);\n\ncreate table if not exists candles (\n  asset text not null,\n  interval text not null,\n  open_time bigint not null,\n  open numeric not null,\n  high numeric not null,\n  low numeric not null,\n  close numeric not null,\n  volume numeric not null,\n  source text not null,\n  primary key (asset, interval, open_time)\n);\n\ncreate table if not exists signals (\n  id text primary key,\n  asset text not null,\n  strategy text not null,\n  side text not null,\n  confidence numeric not null,\n  reason text not null,\n  status text not null,\n  payload jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists signal_evaluations (\n  id text primary key,\n  signal_id text,\n  decision text not null,\n  reasons jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists risk_profiles (\n  id text primary key,\n  payload jsonb not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists automation_policies (\n  id text primary key,\n  payload jsonb not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists paper_accounts (\n  id text primary key,\n  cash_usd numeric not null,\n  peak_equity numeric not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists positions (\n  id text primary key,\n  venue text not null,\n  asset text not null,\n  side text not null,\n  status text not null,\n  leverage numeric not null,\n  collateral_usd numeric not null,\n  size_usd numeric not null,\n  entry_price numeric not null,\n  mark_price numeric,\n  liquidation_price numeric,\n  stop_price numeric,\n  target_price numeric,\n  strategy text,\n  opened_at timestamptz not null default now(),\n  closed_at timestamptz,\n  close_reason text,\n  realized_pnl numeric,\n  fees_usd numeric not null default 0,\n  deadline_ms bigint,\n  idempotency_key text,\n  payload jsonb not null default '{}'::jsonb\n);\n\ncreate table if not exists orders (\n  id text primary key,\n  position_id text,\n  kind text not null,\n  status text not null,\n  idempotency_key text unique,\n  payload jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists executions (\n  id text primary key,\n  order_id text,\n  venue text not null,\n  status text not null,\n  signature text,\n  payload jsonb not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists trade_history (\n  id text primary key,\n  position_id text not null,\n  asset text not null,\n  side text not null,\n  strategy text,\n  realized_pnl numeric not null,\n  fees_usd numeric not null,\n  opened_at timestamptz not null,\n  closed_at timestamptz not null,\n  close_reason text not null\n);\n\ncreate table if not exists automation_jobs (\n  id text primary key,\n  kind text not null,\n  status text not null,\n  idempotency_key text unique,\n  attempts integer not null default 0,\n  payload jsonb not null default '{}'::jsonb,\n  last_error text,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists automation_events (\n  id text primary key,\n  kind text not null,\n  message text not null,\n  payload jsonb not null default '{}'::jsonb,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists provider_health (\n  provider text primary key,\n  status text not null,\n  detail text,\n  checked_at timestamptz not null default now()\n);\n\ncreate table if not exists notifications (\n  id text primary key,\n  level text not null,\n  title text not null,\n  body text not null,\n  created_at timestamptz not null default now(),\n  read_at timestamptz\n);\n\ncreate table if not exists audit_logs (\n  id text primary key,\n  action text not null,\n  detail text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists system_metrics (\n  id text primary key,\n  name text not null,\n  value numeric not null,\n  recorded_at timestamptz not null default now()\n);\n\ncreate table if not exists equity_points (\n  id bigserial primary key,\n  equity numeric not null,\n  recorded_at timestamptz not null default now()\n);\n\ncreate table if not exists backtest_runs (\n  id text primary key,\n  asset text not null,\n  strategy text not null,\n  trades integer not null,\n  wins integer not null,\n  pnl numeric not null,\n  max_drawdown numeric not null,\n  source text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table if not exists engine_lock (\n  id text primary key,\n  owner text not null,\n  expires_at timestamptz not null\n);\n\ninsert into signer_authorizations (id, status, reason)\nvalues (\n  'desk',\n  'BLOCKED',\n  'Live signing is blocked. Jupiter position authority is the owner wallet. No narrowly scoped delegate is configured, and this deployment has no KMS or HSM. Private keys are never created or stored here.'\n)\non conflict (id) do nothing;\n\ninsert into automation_wallets (id, address, status, reason)\nvalues (\n  'desk',\n  null,\n  'BLOCKED',\n  'An automation wallet is not created until a user-authorized external signer exists.'\n)\non conflict (id) do nothing;\n";
var _0003_mainnet_execution_default = "-- Mainnet execution, provider plugins, and SOL billing.\n-- Paper rows are voided, not replayed. Historical paper tables stay in place.\n\nalter table positions add column if not exists signature text;\n\nupdate positions\nset status = 'void_removed_paper',\n    close_reason = 'paper_trading_removed',\n    closed_at = coalesce(closed_at, now())\nwhere venue = 'paper' and status = 'open';\n\ncreate table if not exists provider_plugins (\n  id text primary key,\n  enabled boolean not null default false,\n  status text not null,\n  detail text,\n  last_ok_at timestamptz,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists fee_config (\n  id text primary key,\n  payload jsonb not null,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists billing_ledger (\n  id text primary key,\n  kind text not null,\n  status text not null,\n  usd_amount numeric,\n  sol_amount numeric,\n  sol_usd_rate numeric,\n  rate_source text,\n  rate_at timestamptz,\n  reference text unique,\n  signature text,\n  detail text not null,\n  payload jsonb not null default '{}'::jsonb,\n  created_at timestamptz not null default now()\n);\n\ninsert into fee_config (id, payload)\nvalues (\n  'desk',\n  '{\"planName\":\"Observe\",\"monthlyUsd\":0,\"tradingFeeBps\":0,\"automationFeeUsd\":0,\"treasury\":null,\"note\":\"Platform fees are separate from Jupiter, network, and provider fees. Collateral is never debited for platform fees.\"}'::jsonb\n)\non conflict (id) do nothing;\n\ninsert into provider_plugins (id, enabled, status, detail)\nvalues\n  ('jupiter', true, 'unknown', 'Primary execution venue. No user API key.'),\n  ('solana-rpc', true, 'unknown', 'Mainnet confirmation only. Devnet is rejected.'),\n  ('coingecko', false, 'disabled', 'Optional. Off until you enable it.'),\n  ('gemini', false, 'blocked', 'Credential vault is blocked. No KMS is configured, so keys are not stored.')\non conflict (id) do nothing;\n";
var _0004_execution_controls_default = "-- Execution controls. Does not restore paper trading and does not store keys.\n\ninsert into signer_authorizations (id, status, reason)\nvalues (\n  'desk',\n  'BLOCKED',\n  'No KMS, HSM, or MPC signer is configured. Public watch only. Signing stays blocked.'\n)\non conflict (id) do update set status = 'BLOCKED', reason = excluded.reason, updated_at = now();\n\ncreate table if not exists reconciliation_runs (\n  id text primary key,\n  matched integer not null,\n  closed_local integer not null,\n  remote_only integer not null,\n  detail text not null,\n  created_at timestamptz not null default now()\n);\n";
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
		const migrations = /* #__PURE__ */ Object.assign({
			"/migrations/0002_jupiter_gods.sql": _0002_jupiter_gods_default,
			"/migrations/0003_mainnet_execution.sql": _0003_mainnet_execution_default,
			"/migrations/0004_execution_controls.sql": _0004_execution_controls_default
		});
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
* 0003 is the mainnet execution, provider, and billing schema.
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
/** Names that must never be present. Values are not read into logs or responses. */
var FORBIDDEN_KEY_ENV = [
	"SOLANA_PRIVATE_KEY",
	"PRIVATE_KEY",
	"WALLET_SECRET",
	"SEED_PHRASE",
	"MNEMONIC"
];
var SECRET = /seed|mnemonic|private key/i;
function assertNoKeyMaterial(env) {
	for (const name of FORBIDDEN_KEY_ENV) if (env[name]?.trim()) throw new Error(`Refusing the trade path because ${name} is set. Remove it. This process does not accept private keys or seed phrases.`);
}
function grantFromPolicy(policy, now = Date.now()) {
	const expires = policy.authorizationExpiresAt ? Date.parse(policy.authorizationExpiresAt) : NaN;
	return {
		status: "BLOCKED",
		publicKey: null,
		markets: [
			"SOL",
			"ETH",
			"BTC"
		].filter((asset) => policy.markets[asset]),
		maxLeverage: policy.leverageLimit,
		maxCollateralUsd: policy.maxCollateralPerPositionUsd,
		expiresAt: Number.isFinite(expires) ? expires : null,
		reason: now && policy.emergency ? "Kill switch is latched. Delegated signing stays blocked." : "No KMS, HSM, or MPC signer is injected. The allowlist and leverage cap still apply to unsigned Jupiter builds."
	};
}
function assertTradeAuthority(policy, req, now = Date.now()) {
	const reasons = [];
	if (policy.emergency) reasons.push("Kill switch is on. New transactions are blocked.");
	const grant = grantFromPolicy(policy, now);
	if (!grant.markets.includes(req.asset)) reasons.push(`${req.asset} is outside the market allowlist.`);
	const autopilotCap = Math.min(grant.maxLeverage, 10);
	if (req.mode === "autopilot" && req.leverage > autopilotCap + 1e-9) reasons.push(`Autopilot leverage is above the delegated cap of ${autopilotCap}x.`);
	if (req.leverage > 250 + 1e-9) reasons.push("Leverage is above the Jupiter JLP ceiling of 250x.");
	if (req.collateralUsd > grant.maxCollateralUsd + 1e-6) reasons.push("Collateral is above the delegated per-position cap.");
	if (grant.expiresAt != null && req.mode === "autopilot" && now > grant.expiresAt) reasons.push("Delegated authorization has expired.");
	return reasons;
}
/**
* Vault injection point. There is no default signer.
* A future KMS client must be passed in by the host. This function never constructs one.
*/
function resolveVaultSigner(env) {
	assertNoKeyMaterial(env);
	if (env.GODS_KMS_KEY_ID?.trim() || env.GODS_VAULT_KEY?.trim()) return {
		signer: null,
		status: "BLOCKED",
		reason: "A vault key id is set, but no KMS client is linked in this build. Signing stays blocked."
	};
	return {
		signer: null,
		status: "BLOCKED",
		reason: "No delegated signer is injected."
	};
}
function classifySimulation(value) {
	if (!value) return {
		passed: false,
		executable: false,
		status: "BLOCKED",
		detail: "No simulation result. Nothing was submitted."
	};
	if (value.err) return {
		passed: false,
		executable: false,
		status: "SIMULATION_FAILED",
		detail: `Pre-trade simulation failed: ${typeof value.err === "string" ? value.err : JSON.stringify(value.err)}. Not submitted.`
	};
	return {
		passed: true,
		executable: false,
		status: "SIMULATED",
		detail: "Mainnet simulation returned no program error. The transaction is still unsigned and was not broadcast."
	};
}
function evaluateBreakers(input) {
	if (input.emergency) return {
		trip: true,
		reason: "Kill switch is on."
	};
	if (!input.verifiedBook) return {
		trip: false,
		reason: null
	};
	if (input.allocatedUsd > input.authorizedUsd + 1e-6) return {
		trip: true,
		reason: "Open collateral is above authorized trading capital."
	};
	if (input.realizedTodayUsd <= -input.dailyLossLimitUsd) return {
		trip: true,
		reason: "Daily loss limit reached. Kill switch latched."
	};
	const unrealized = input.unrealizedUsd ?? 0;
	const loss = Math.min(0, input.realizedTodayUsd) + Math.min(0, unrealized);
	const drawdown = input.authorizedUsd > 0 ? Math.abs(loss) / input.authorizedUsd * 100 : 0;
	if (loss < 0 && drawdown >= input.maxDrawdownPct) return {
		trip: true,
		reason: "Drawdown breaker latched the kill switch."
	};
	return {
		trip: false,
		reason: null
	};
}
function planReconciliation(localOpenIds, remoteIds) {
	const remote = new Set(remoteIds);
	const local = new Set(localOpenIds);
	const matched = localOpenIds.filter((id) => remote.has(id));
	const closedLocal = localOpenIds.filter((id) => !remote.has(id));
	const remoteOnly = remoteIds.filter((id) => !local.has(id));
	return {
		matched,
		closedLocal,
		remoteOnly,
		changed: closedLocal.length > 0 || remoteOnly.length > 0
	};
}
function claimIdempotency(existingKeys, key) {
	if (!key || SECRET.test(key)) return {
		ok: false,
		reason: "Idempotency key is missing or unsafe."
	};
	if (existingKeys.includes(key)) return {
		ok: false,
		reason: "Duplicate order suppressed."
	};
	return { ok: true };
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
/** Historical-study accounting. Never used to record a live or displayed fill. */
function applyStudyActions(book, actions, now, id = () => crypto.randomUUID()) {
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
		if (p.liquidationPrice > 0 && mark <= p.liquidationPrice) return "liquidation";
		if (p.stopPrice > 0 && mark <= p.stopPrice) return "stop";
		if (p.deadline > 0 && now >= p.deadline) return "max_hold";
		if (p.targetPrice > 0 && mark >= p.targetPrice) return "target";
		return null;
	}
	if (p.liquidationPrice > 0 && mark >= p.liquidationPrice) return "liquidation";
	if (p.stopPrice > 0 && mark >= p.stopPrice) return "stop";
	if (p.deadline > 0 && now >= p.deadline) return "max_hold";
	if (p.targetPrice > 0 && mark <= p.targetPrice) return "target";
	return null;
}
var BLOCK_REOPEN = /* @__PURE__ */ new Set([
	"stop",
	"liquidation",
	"max_hold",
	"emergency",
	"flatten",
	"liq_distance"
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
			notes.push(`${position.asset} mark unavailable. Live position left untouched.`);
			continue;
		}
		const dist = liquidationDistance(mark.price, position.liquidationPrice, position.side);
		if (position.liquidationPrice > 0 && dist * 100 < input.policy.minLiquidationDistancePct) {
			actions.push({
				type: "close",
				positionId: position.id,
				price: mark.price,
				reason: "liq_distance"
			});
			closedAssets.set(position.asset, "liq_distance");
			notes.push(`${position.asset} liquidation distance ${(dist * 100).toFixed(2)}% is under the safety floor. Close intent only.`);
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
		notes.push(`${position.asset} ${reason} is a close intent. It is not a fill.`);
	}
	const preview = applyStudyActions(input.book, actions, input.now, () => "preview");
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
		else notes.push("Engine is not running. Existing live positions are not simulated closed.");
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
		if (row.confidence + 1e-9 < input.policy.minConfidence) continue;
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
			const age = input.now - last.closedAt;
			const loss = last.reason === "stop" || last.reason === "liquidation" || last.reason === "liq_distance";
			const cooldownMs = (loss ? input.policy.cooldownAfterLossMinutes : input.policy.cooldownAfterCloseMinutes) * 6e4;
			if (age >= 0 && age < cooldownMs) {
				notes.push(`${candidate.asset} is inside the ${loss ? "loss" : "close"} cooldown.`);
				continue;
			}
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
		const room = Math.min(input.policy.collateralLimitUsd - preview.book.positions.reduce((s, p) => s + p.collateralUsd, 0), input.policy.maxCollateralPerPositionUsd, input.policy.maxTradingCapitalUsd);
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
			slippageBps: Math.min(input.policy.maxSlippageBps, 50),
			markPrice: mark.price,
			volume24h: mark.volume24h,
			referencePrice: mark.referencePrice,
			markAgeMs: input.now - mark.observedAt,
			referenceAgeMs: mark.referenceAt == null ? null : input.now - mark.referenceAt,
			markOk: mark.ok,
			authorizedRemainingUsd: cash,
			openPositions: preview.book.positions.length + opens,
			assetExposureUsd: exposure,
			tradesToday: input.tradesToday + opens,
			mode: "autopilot",
			confidence: candidate.confidence
		}, preview.book.positions);
		if (!decision.ok) {
			notes.push(`${candidate.asset} ${candidate.assessment.strategy}: ${decision.reasons[0]}`);
			continue;
		}
		const entry = planningPrice(mark.price, side, Math.min(input.policy.maxSlippageBps, 50));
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
			slippageBps: Math.min(input.policy.maxSlippageBps, 50)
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
		notes.push(`Risk approved an intent to open ${side} ${candidate.asset} via ${candidate.assessment.strategy} at ${leverage}x. Liq distance ${(dist * 100).toFixed(2)}%. Not a fill.`);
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
	const slippageBps = Math.min(input.policy.maxSlippageBps, 100);
	const decision = reviewEntry({
		...input.policy,
		engine: "running",
		haltReason: null
	}, {
		asset: input.asset,
		side: input.side,
		leverage: input.leverage,
		collateralUsd: input.collateralUsd,
		slippageBps,
		markPrice: input.mark.price,
		volume24h: input.mark.volume24h,
		referencePrice: input.mark.referencePrice,
		markAgeMs: input.now - input.mark.observedAt,
		referenceAgeMs: input.mark.referenceAt == null ? null : input.now - input.mark.referenceAt,
		markOk: input.mark.ok,
		authorizedRemainingUsd: input.book.cashUsd,
		openPositions: input.book.positions.length,
		assetExposureUsd: exposure,
		tradesToday: input.tradesToday,
		mode: "manual"
	}, input.book.positions);
	if (!decision.ok) return {
		ok: false,
		reasons: decision.reasons
	};
	const entry = planningPrice(input.mark.price, input.side, slippageBps);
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
			slippageBps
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
		leverageLimit: Math.min(input.policy.leverageLimit, 3),
		minLiquidationDistancePct: Math.min(input.policy.minLiquidationDistancePct, 8),
		cooldownAfterCloseMinutes: 0,
		cooldownAfterLossMinutes: 0
	};
	const seed = policy.maxTradingCapitalUsd;
	let book = {
		cashUsd: seed,
		positions: []
	};
	let peak = seed;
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
		const applied = applyStudyActions(book, plan.actions, bar.openTime);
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
	const flat = applyStudyActions(book, book.positions.map((p) => ({
		type: "close",
		positionId: p.id,
		price: end.close,
		reason: "study_end"
	})), end.openTime);
	let pnl = 0;
	for (const t of flat.closed) {
		pnl += t.realizedPnlUsd;
		trades += 1;
		if (t.realizedPnlUsd >= 0) wins += 1;
	}
	const openPnl = flat.book.cashUsd - seed;
	return {
		trades,
		wins,
		pnl: openPnl,
		maxDrawdownPct: maxDd
	};
}
/** Live-trade status. A quote, a built transaction, or a signature alone is not EXECUTED. */
var LIVE_BLOCK_LABEL = "BLOCKED — LIVE EXECUTION UNAVAILABLE";
var CUSTODY_DISCLOSURE = "Non-custodial watch. This app stores a public address only. It does not create, store, or ask for a seed phrase or private key. Background signing is blocked because no delegated signer, MPC, or KMS/HSM is configured. You sign in your own wallet. A trade is EXECUTED only after Solana mainnet confirmation and a Jupiter position reconciliation.";
function classifyExecution(input) {
	if (!input.riskApproved) return "RISK_REJECTED";
	if (input.chainError) return "FAILED";
	if (input.signature && input.chainConfirmed && input.reconciled) return "EXECUTED";
	if (input.signature && input.chainConfirmed) return "CONFIRMED_UNRECONCILED";
	if (input.signature) return "SUBMITTED";
	if (input.hasSignedTransaction) return "AWAITING_SIGNATURE";
	return "BLOCKED";
}
var MAINNET_RPC = "https://api.mainnet-beta.solana.com";
var BASE58$1 = /^[1-9A-HJ-NP-Za-km-z]{32,88}$/;
function assertSolanaSignature(value) {
	const trimmed = value.trim();
	if (/\s/.test(trimmed) || /seed|mnemonic|private/i.test(trimmed)) throw new Error("Paste a transaction signature only. Seed phrases are rejected.");
	if (!BASE58$1.test(trimmed) || trimmed.length < 64) throw new Error("That is not a Solana transaction signature.");
	return trimmed;
}
function assertMainnetUrl(value, kind) {
	let url;
	try {
		url = new URL(value);
	} catch {
		throw new Error(`${kind} URL is not valid.`);
	}
	if (url.protocol !== "https:") throw new Error(`${kind} URL must be https.`);
	const host = url.hostname.toLowerCase();
	if (host === "localhost" || host.endsWith(".local") || host === "127.0.0.1") throw new Error("Local endpoints are rejected.");
	if (/devnet|testnet/.test(host) || /devnet|testnet/.test(url.pathname)) throw new Error("Devnet and testnet endpoints are rejected. Production trading is mainnet only.");
	if (kind === "perps" && host !== "perps-api.jup.ag") throw new Error("Jupiter perpetuals calls must use perps-api.jup.ag.");
	if (kind === "perps" && !url.pathname.startsWith("/v1") && !url.pathname.startsWith("/v2")) throw new Error("Jupiter perpetuals path must be /v1 or /v2.");
	return url.toString();
}
/** Jupiter quote and position USD integers use 6 decimal places. Human strings are left as-is. */
function usdFromProvider(value, scale) {
	if (value == null || value === "") return null;
	if (typeof value === "number") {
		if (!Number.isFinite(value)) return null;
		return scale === "raw6" ? value / 1e6 : value;
	}
	const text = String(value).trim();
	if (!text) return null;
	const n = Number(text);
	if (!Number.isFinite(n)) return null;
	if (scale === "human" || text.includes(".")) return n;
	return n / 1e6;
}
var g$1 = globalThis;
var ProviderError = class extends Error {
	kind;
	constructor(kind, message) {
		super(message);
		this.kind = kind;
	}
};
function circuit() {
	if (!g$1.__jgCircuit) g$1.__jgCircuit = {
		failures: 0,
		openUntil: 0
	};
	return g$1.__jgCircuit;
}
function beforeCall() {
	const state = circuit();
	if (Date.now() < state.openUntil) throw new ProviderError("circuit", "Jupiter circuit is open after repeated failures. No request was sent.");
}
function noteSuccess() {
	const state = circuit();
	state.failures = 0;
	state.openUntil = 0;
}
function noteFailure() {
	const state = circuit();
	state.failures += 1;
	if (state.failures >= 4) state.openUntil = Date.now() + 3e4;
}
function num$1(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : null;
}
async function readJson(url, attempt = 0) {
	assertMainnetUrl(url, "perps");
	beforeCall();
	try {
		const res = await fetch(url, {
			signal: AbortSignal.timeout(8e3),
			headers: { accept: "application/json" }
		});
		if (res.status === 429) {
			noteFailure();
			throw new ProviderError("rate_limit", `Jupiter rate limited ${url}`);
		}
		if (!res.ok) {
			noteFailure();
			throw new ProviderError(res.status >= 500 ? "server" : "client", `${res.status} ${url}`);
		}
		noteSuccess();
		return res.json();
	} catch (error) {
		if (error instanceof ProviderError) throw error;
		const timedOut = error instanceof Error && error.name === "TimeoutError";
		if (attempt < 1 && !timedOut) return readJson(url, attempt + 1);
		noteFailure();
		throw new ProviderError(timedOut ? "timeout" : "network", error instanceof Error ? error.message : "Jupiter request failed");
	}
}
async function fetchStats(mint) {
	const body = await readJson(`${PERPS_API}/market-stats?mint=${encodeURIComponent(mint)}`);
	const price = num$1(body.price);
	if (price == null || price <= 0) throw new ProviderError("invalid", "Jupiter market-stats had no price.");
	return {
		price,
		change24h: num$1(body.priceChange24H) ?? 0,
		high24h: num$1(body.priceHigh24H) ?? price,
		low24h: num$1(body.priceLow24H) ?? price,
		volume24h: num$1(body.volume) ?? 0
	};
}
async function fetchPool(mint) {
	const body = await readJson(`${PERPS_API}/pool-info?mint=${encodeURIComponent(mint)}`);
	const longLiq = num$1(body.longAvailableLiquidity);
	const shortLiq = num$1(body.shortAvailableLiquidity);
	if (longLiq == null || shortLiq == null) throw new ProviderError("invalid", "Jupiter pool-info was missing liquidity.");
	return {
		longAvailableLiquidity: longLiq,
		shortAvailableLiquidity: shortLiq,
		longBorrowRatePercent: num$1(body.longBorrowRatePercent) ?? 0,
		shortBorrowRatePercent: num$1(body.shortBorrowRatePercent) ?? 0,
		openFeePercent: num$1(body.openFeePercent) ?? 0,
		maxPriceImpactFeePercent: num$1(body.maxPriceImpactFeePercent)
	};
}
async function fetchBinance(symbol) {
	const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=15m&limit=120`;
	const res = await fetch(url, {
		signal: AbortSignal.timeout(8e3),
		headers: { accept: "application/json" }
	});
	if (!res.ok) throw new Error(`${res.status} binance`);
	const body = await res.json();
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
	const url = `https://api.exchange.coinbase.com/products/${encodeURIComponent(product)}/candles?granularity=900`;
	const res = await fetch(url, {
		signal: AbortSignal.timeout(8e3),
		headers: { accept: "application/json" }
	});
	if (!res.ok) throw new Error(`${res.status} coinbase`);
	const body = await res.json();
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
		let pool = null;
		let error = null;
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
			pool,
			candles,
			candleSource,
			error
		};
	}));
	const bundle = {
		markets,
		jupiterUp: markets.some((m) => m.stats != null),
		candlesUp: markets.some((m) => m.candles.length >= 60),
		detail: markets.map((m) => `${m.spec.asset}:${m.stats ? "mark" : "no-mark"}/${m.pool ? "pool" : "no-pool"}/${m.candleSource ?? "no-candles"}`).join(" · "),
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
async function postPerps(path, body) {
	const url = assertMainnetUrl(`${PERPS_API}${path}`, "perps");
	beforeCall();
	try {
		const res = await fetch(url, {
			method: "POST",
			signal: AbortSignal.timeout(12e3),
			headers: {
				"content-type": "application/json",
				accept: "application/json"
			},
			body: JSON.stringify(body)
		});
		const payload = await res.json();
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
		throw new ProviderError(error instanceof Error && error.name === "TimeoutError" ? "timeout" : "network", error instanceof Error ? error.message : "Jupiter request failed");
	}
}
function readTx(payload, fallback) {
	const tx = typeof payload.serializedTxBase64 === "string" ? payload.serializedTxBase64 : "";
	if (!tx) return {
		ok: false,
		message: fallback
	};
	return {
		ok: true,
		quote: payload.quote && typeof payload.quote === "object" ? payload.quote : null,
		serializedTxBase64: tx,
		positionPubkey: typeof payload.positionPubkey === "string" ? payload.positionPubkey : null,
		requireKeeperSignature: typeof payload.requireKeeperSignature === "boolean" ? payload.requireKeeperSignature : null,
		txMetadata: payload.txMetadata && typeof payload.txMetadata === "object" ? payload.txMetadata : null
	};
}
async function requestIncrease(input) {
	try {
		return readTx(await postPerps("/positions/increase", {
			asset: input.asset,
			inputToken: "USDC",
			inputTokenAmount: usdcAtomic(input.collateralUsd),
			leverage: String(input.leverage),
			maxSlippageBps: String(Math.round(input.slippageBps)),
			side: input.side,
			walletAddress: input.walletAddress
		}), "Jupiter did not return a serialized transaction. Nothing was signed or submitted.");
	} catch (error) {
		return {
			ok: false,
			message: error instanceof Error ? error.message : "Jupiter request failed"
		};
	}
}
async function requestDecrease(input) {
	try {
		return readTx(await postPerps("/positions/decrease", {
			positionPubkey: input.positionPubkey,
			entirePosition: input.entirePosition ?? false,
			sizeUsdDelta: input.entirePosition || input.sizeUsd == null ? null : usdcAtomic(input.sizeUsd),
			collateralUsdDelta: null,
			maxSlippageBps: String(Math.round(input.slippageBps)),
			receiveToken: input.receiveToken ?? "USDC"
		}), "Jupiter did not return a decrease transaction. The position was not closed.");
	} catch (error) {
		return {
			ok: false,
			message: error instanceof Error ? error.message : "Jupiter decrease failed"
		};
	}
}
async function requestTpsl(input) {
	try {
		return readTx(await postPerps("/tpsl", {
			walletAddress: input.walletAddress,
			positionPubkey: input.positionPubkey,
			tpsl: [{
				requestType: input.requestType,
				receiveToken: "USDC",
				triggerPrice: usdcAtomic(input.triggerPriceUsd),
				entirePosition: true
			}]
		}), "Jupiter did not return a TP/SL transaction. No stop is active.");
	} catch (error) {
		return {
			ok: false,
			message: error instanceof Error ? error.message : "Jupiter TP/SL failed"
		};
	}
}
async function requestCloseAll(walletAddress) {
	try {
		const payload = await postPerps("/positions/close-all", { walletAddress });
		const txs = (Array.isArray(payload.serializedTxs) ? payload.serializedTxs : []).map((row) => {
			const r = row;
			const serializedTxBase64 = typeof r.serializedTxBase64 === "string" ? r.serializedTxBase64 : "";
			if (!serializedTxBase64) return null;
			return {
				serializedTxBase64,
				positionRequestPubkey: typeof r.positionRequestPubkey === "string" ? r.positionRequestPubkey : null
			};
		}).filter((row) => row != null);
		if (!txs.length) return {
			ok: false,
			message: "Jupiter returned no close transactions. Nothing was submitted."
		};
		const meta = payload.txMetadata && typeof payload.txMetadata === "object" ? payload.txMetadata : null;
		return {
			ok: true,
			txs,
			blockhash: meta && typeof meta.blockhash === "string" ? meta.blockhash : null
		};
	} catch (error) {
		return {
			ok: false,
			message: error instanceof Error ? error.message : "Close-all failed"
		};
	}
}
async function relaySignedTransaction(input) {
	if (input.serializedTxBase64.length < 32 || /seed|mnemonic|private/i.test(input.serializedTxBase64)) return {
		ok: false,
		message: "Refusing that payload. Sign the Jupiter transaction in your wallet."
	};
	try {
		const payload = await postPerps("/transaction/execute", {
			action: input.action,
			serializedTxBase64: input.serializedTxBase64
		});
		const txid = typeof payload.txid === "string" ? payload.txid : "";
		if (!txid) return {
			ok: false,
			message: "Jupiter execute did not return a transaction id. Not confirmed."
		};
		return {
			ok: true,
			txid
		};
	} catch (error) {
		return {
			ok: false,
			message: error instanceof Error ? error.message : "Execute relay failed"
		};
	}
}
function assetOf(value) {
	if (value === "SOL" || value === "ETH" || value === "BTC") return value;
	return null;
}
function normalizePosition(row) {
	const asset = assetOf(String(row.asset ?? ""));
	const side = row.side === "long" || row.side === "short" ? row.side : null;
	if (!asset || !side) return null;
	const id = typeof row.positionPubkey === "string" ? row.positionPubkey : "";
	if (!id) return null;
	const tpsl = Array.isArray(row.tpslRequests) ? row.tpslRequests : [];
	const trigger = (type) => {
		const hit = tpsl.find((item) => item.requestType === type);
		return hit ? usdFromProvider(hit.triggerPriceUsd, "raw6") : null;
	};
	const created = num$1(row.createdTime);
	return {
		id,
		asset,
		side,
		leverage: num$1(row.leverage) ?? 0,
		collateralUsd: usdFromProvider(row.collateralUsd, "raw6") ?? 0,
		sizeUsd: usdFromProvider(row.sizeUsd, "raw6") ?? 0,
		entryPrice: usdFromProvider(row.entryPriceUsd, "raw6") ?? 0,
		stopPrice: trigger("sl") ?? 0,
		targetPrice: trigger("tp") ?? 0,
		liquidationPrice: usdFromProvider(row.liquidationPriceUsd, "raw6") ?? 0,
		strategy: "trend",
		openedAt: created ? created * 1e3 : Date.now(),
		deadline: 0,
		openFeeUsd: usdFromProvider(row.openFeesUsd, "raw6") ?? 0,
		idempotencyKey: id,
		pnlUsd: usdFromProvider(row.pnlAfterFeesUsd, "raw6"),
		markPrice: usdFromProvider(row.markPriceUsd, "raw6"),
		tpsl: tpsl.length ? `${tpsl.length} on-chain request${tpsl.length === 1 ? "" : "s"}` : "No TP/SL request on the position",
		source: "jupiter"
	};
}
async function fetchPositions(address) {
	try {
		const url = new URL(`${PERPS_API}/positions`);
		url.searchParams.set("walletAddress", address);
		const body = await readJson(url.toString());
		const rows = (Array.isArray(body.dataList) ? body.dataList : []).map((row) => normalizePosition(row)).filter((row) => row != null);
		return {
			ok: true,
			detail: `${rows.length} open Jupiter position${rows.length === 1 ? "" : "s"} on mainnet.`,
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
async function fetchTrades(address) {
	try {
		const url = new URL(`${PERPS_API}/trades`);
		url.searchParams.set("walletAddress", address);
		const body = await readJson(url.toString());
		const rows = (Array.isArray(body.dataList) ? body.dataList : []).slice(0, 8).map((row) => {
			const r = row;
			const created = num$1(r.createdTime);
			return {
				action: String(r.action ?? "—"),
				asset: String(r.asset ?? r.mint ?? "—"),
				side: String(r.side ?? "—"),
				fee: String(r.fee ?? "—"),
				at: created ? (/* @__PURE__ */ new Date(created * 1e3)).toISOString() : ""
			};
		});
		return {
			ok: true,
			detail: `${num$1(body.count) ?? rows.length} Jupiter trades.`,
			rows
		};
	} catch (err) {
		return {
			ok: false,
			detail: err instanceof Error ? err.message : "Trade history failed.",
			rows: []
		};
	}
}
async function checkJupiterHealth() {
	try {
		const stats = await fetchStats(MARKETS[0].mint);
		return {
			ok: stats.price > 0,
			detail: `SOL mark ${stats.price}`
		};
	} catch (error) {
		return {
			ok: false,
			detail: error instanceof Error ? error.message : "Jupiter health failed"
		};
	}
}
async function rpc(method, params, endpoint = MAINNET_RPC) {
	const url = assertMainnetUrl(endpoint, "rpc");
	const res = await fetch(url, {
		method: "POST",
		signal: AbortSignal.timeout(12e3),
		headers: { "content-type": "application/json" },
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method,
			params
		})
	});
	if (!res.ok) throw new Error(`RPC ${res.status}`);
	const body = await res.json();
	if (body.error) throw new Error(body.error.message ?? "RPC error");
	return body.result;
}
async function checkMainnetRpc(endpoint = MAINNET_RPC) {
	try {
		if (await rpc("getGenesisHash", [], endpoint) !== "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d") return {
			ok: false,
			detail: "RPC genesis is not Solana mainnet-beta. Refused."
		};
		return {
			ok: true,
			detail: "Genesis matches mainnet-beta."
		};
	} catch (error) {
		return {
			ok: false,
			detail: error instanceof Error ? error.message : "RPC check failed"
		};
	}
}
async function simulateUnsignedTransaction(txBase64, endpoint = MAINNET_RPC) {
	if (!txBase64 || txBase64.length < 32 || /seed|mnemonic|private/i.test(txBase64)) return {
		ok: false,
		detail: "Refusing to simulate that payload.",
		err: "invalid payload",
		value: { err: "invalid payload" }
	};
	try {
		const gate = await checkMainnetRpc(endpoint);
		if (!gate.ok) return {
			ok: false,
			detail: gate.detail,
			err: null,
			value: null
		};
		const value = (await rpc("simulateTransaction", [txBase64, {
			encoding: "base64",
			sigVerify: false,
			replaceRecentBlockhash: true,
			commitment: "processed"
		}], endpoint))?.value ?? null;
		if (!value) return {
			ok: false,
			detail: "RPC returned no simulation value.",
			err: null,
			value: null
		};
		if (value.err) {
			const err = typeof value.err === "string" ? value.err : JSON.stringify(value.err);
			return {
				ok: false,
				detail: err,
				err,
				value
			};
		}
		return {
			ok: true,
			detail: "Simulation returned no program error.",
			err: null,
			value
		};
	} catch (error) {
		return {
			ok: false,
			detail: error instanceof Error ? error.message : "Simulation request failed",
			err: null,
			value: null
		};
	}
}
async function confirmMainnetSignature(signature, endpoint = MAINNET_RPC) {
	const gate = await checkMainnetRpc(endpoint);
	if (!gate.ok) throw new Error(gate.detail);
	const result = await rpc("getTransaction", [signature, {
		encoding: "json",
		commitment: "confirmed",
		maxSupportedTransactionVersion: 0
	}], endpoint);
	if (!result) return {
		found: false,
		confirmed: false,
		err: null
	};
	const err = result.meta?.err;
	if (err) return {
		found: true,
		confirmed: true,
		err: typeof err === "string" ? err : JSON.stringify(err)
	};
	return {
		found: true,
		confirmed: true,
		err: null
	};
}
async function checkCoinGecko() {
	try {
		const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd", {
			signal: AbortSignal.timeout(8e3),
			headers: { accept: "application/json" }
		});
		if (!res.ok) return {
			ok: false,
			detail: `CoinGecko ${res.status}`
		};
		const usd = (await res.json()).solana?.usd;
		if (!(usd && usd > 0)) return {
			ok: false,
			detail: "CoinGecko returned no SOL price."
		};
		return {
			ok: true,
			detail: `SOL ${usd}`
		};
	} catch (error) {
		return {
			ok: false,
			detail: error instanceof Error ? error.message : "CoinGecko failed"
		};
	}
}
var jupiterVenue = {
	id: "jupiter-jlp",
	network: "solana-mainnet-beta",
	health: () => checkJupiterHealth(),
	positions: (address) => fetchPositions(address),
	increase: (input) => requestIncrease(input),
	decrease: (input) => requestDecrease(input),
	tpsl: (input) => requestTpsl(input),
	closeAll: (address) => requestCloseAll(address),
	async simulate(txBase64) {
		const raw = await simulateUnsignedTransaction(txBase64);
		if (!raw.ok && raw.err == null && !raw.value) return classifySimulation(null);
		return classifySimulation(raw.value);
	},
	confirm: (signature) => confirmMainnetSignature(signature)
};
function getVenue(env = process.env) {
	const requested = (env.GODS_VENUE ?? "jupiter-jlp").trim();
	if (requested !== "jupiter-jlp") throw new Error(`Venue "${requested}" is not installed. Paper, mock, and dry-run venues are refused.`);
	return jupiterVenue;
}
/** Only providers whose public contracts were checked for this build. */
var PROVIDER_CATALOG = [
	{
		id: "jupiter",
		name: "Jupiter Perpetuals",
		description: "Primary venue for JLP market stats, quotes, increase, decrease, and TP/SL transactions.",
		registrationUrl: "https://developers.jup.ag/",
		docsUrl: "https://perps-api.jup.ag/v2/docs",
		required: true,
		needsKey: false,
		features: "Market stats, pool info, positions, trades, unsigned increase/decrease/TP-SL, signed execute relay."
	},
	{
		id: "solana-rpc",
		name: "Solana mainnet RPC",
		description: "Confirms signatures against mainnet-beta genesis. Devnet URLs are rejected.",
		registrationUrl: "https://solana.com/rpc",
		docsUrl: "https://solana.com/docs/rpc",
		required: true,
		needsKey: false,
		features: "getGenesisHash, getTransaction. Public mainnet endpoint unless you later configure your own mainnet RPC."
	},
	{
		id: "coingecko",
		name: "CoinGecko",
		description: "Optional reference prices. Not required for Jupiter execution or SOL fee quotes.",
		registrationUrl: "https://www.coingecko.com/en/api",
		docsUrl: "https://docs.coingecko.com/",
		required: false,
		needsKey: false,
		features: "Public simple price. Disabled until you turn it on."
	},
	{
		id: "gemini",
		name: "Gemini",
		description: "Optional model commentary. This deployment has no KMS, so API keys are not stored.",
		registrationUrl: "https://aistudio.google.com/apikey",
		docsUrl: "https://ai.google.dev/gemini-api/docs",
		required: false,
		needsKey: true,
		features: "Connection test only. The key is not written to the database, logs, or the browser bundle."
	}
];
function providerSpec(id) {
	return PROVIDER_CATALOG.find((row) => row.id === id);
}
var BLOCK_REASON = `${LIVE_BLOCK_LABEL}. No delegated signer, MPC, or KMS/HSM is configured. Autonomous broadcast stays off. Unsigned Jupiter transactions are not positions. A signature is not a fill until mainnet confirms it and the Jupiter position book matches.`;
var g = globalThis;
var DEFAULT_FEE = {
	planName: "Observe",
	monthlyUsd: 0,
	tradingFeeBps: 0,
	automationFeeUsd: 0,
	treasury: null,
	note: "Platform fees are separate from Jupiter, network, and provider fees. Collateral is never debited for platform fees."
};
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
		},
		maxTradingCapitalUsd: num(raw.maxTradingCapitalUsd ?? DEFAULT_POLICY.maxTradingCapitalUsd),
		maxCollateralPerPositionUsd: num(raw.maxCollateralPerPositionUsd ?? DEFAULT_POLICY.maxCollateralPerPositionUsd),
		minLiquidationDistancePct: num(raw.minLiquidationDistancePct ?? DEFAULT_POLICY.minLiquidationDistancePct),
		minConfidence: num(raw.minConfidence ?? DEFAULT_POLICY.minConfidence) || DEFAULT_POLICY.minConfidence,
		cooldownAfterCloseMinutes: num(raw.cooldownAfterCloseMinutes ?? DEFAULT_POLICY.cooldownAfterCloseMinutes),
		cooldownAfterLossMinutes: num(raw.cooldownAfterLossMinutes ?? DEFAULT_POLICY.cooldownAfterLossMinutes)
	};
}
function coerceFee(value) {
	const raw = asObject(value);
	return {
		planName: typeof raw.planName === "string" ? raw.planName.slice(0, 40) : DEFAULT_FEE.planName,
		monthlyUsd: num(raw.monthlyUsd),
		tradingFeeBps: num(raw.tradingFeeBps),
		automationFeeUsd: num(raw.automationFeeUsd),
		treasury: typeof raw.treasury === "string" && raw.treasury ? raw.treasury : null,
		note: typeof raw.note === "string" ? raw.note : DEFAULT_FEE.note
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
	}
	await sql`
    update positions
    set status = 'void_removed_paper', close_reason = 'paper_trading_removed', closed_at = coalesce(closed_at, now())
    where venue = 'paper' and status = 'open'
  `;
	if (!(await sql`select id from fee_config where id = 'desk'`).length) await sql`insert into fee_config (id, payload) values ('desk', ${JSON.stringify(DEFAULT_FEE)}::jsonb)`;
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
async function readFee(sql) {
	return coerceFee((await sql`select payload from fee_config where id = 'desk'`)[0]?.payload ?? DEFAULT_FEE);
}
async function pluginEnabled(sql, id) {
	const rows = await sql`select enabled from provider_plugins where id = ${id}`;
	if (!rows.length) return id === "jupiter" || id === "solana-rpc";
	return Boolean(rows[0].enabled);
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
function toPosition(row) {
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
		idempotencyKey: row.idempotencyKey
	};
}
async function liveBook(sql, policy) {
	const address = (await sql`select address from wallets where id = 'watch'`)[0]?.address ?? null;
	let live = [];
	let verified = false;
	let source = "No watch address. Authorized capital is not a balance, and there is no live position book.";
	if (address) {
		const remote = await getVenue().positions(address);
		if (remote.ok) {
			live = remote.rows;
			verified = true;
			source = remote.detail;
			const plan = planReconciliation((await sql`select id from positions where venue = 'mainnet' and status = 'open'`).map((row) => row.id), live.map((row) => row.id));
			await syncPositions(sql, live);
			if (plan.changed || !g.__jgBootReconcile) {
				const detail = `Matched ${plan.matched.length}. Local rows absent on Jupiter ${plan.closedLocal.length}. Remote rows adopted ${plan.remoteOnly.length}. Absence is not booked as realized P&L.`;
				await sql`
          insert into reconciliation_runs (id, matched, closed_local, remote_only, detail)
          values (${nid("recon")}, ${plan.matched.length}, ${plan.closedLocal.length}, ${plan.remoteOnly.length}, ${detail})
        `;
				await audit(sql, "reconcile", detail);
				g.__jgBootReconcile = true;
			}
		} else {
			source = `Jupiter positions unavailable: ${remote.detail}`;
			if (!g.__jgBootReconcile) {
				await sql`
          insert into reconciliation_runs (id, matched, closed_local, remote_only, detail)
          values (${nid("recon")}, 0, 0, 0, ${"Startup reconciliation blocked. Jupiter positions did not verify, so no local book was rewritten."})
        `;
				g.__jgBootReconcile = true;
			}
		}
	}
	if (!address && !g.__jgBootReconcile) {
		await sql`
      insert into reconciliation_runs (id, matched, closed_local, remote_only, detail)
      values (${nid("recon")}, 0, 0, 0, ${"Startup reconciliation has no watch address. No book was invented."})
    `;
		g.__jgBootReconcile = true;
	}
	const locked = live.reduce((sum, row) => sum + row.collateralUsd, 0);
	return {
		book: {
			cashUsd: Math.max(0, policy.maxTradingCapitalUsd - locked),
			positions: live.map(toPosition)
		},
		source,
		live,
		verified
	};
}
async function syncPositions(sql, rows) {
	const existing = await sql`select id from positions where venue = 'mainnet' and status = 'open'`;
	const ids = new Set(rows.map((row) => row.id));
	for (const row of existing) {
		if (ids.has(row.id)) continue;
		await sql`
      update positions
      set status = 'closed', close_reason = 'reconciled:absent', closed_at = now()
      where id = ${row.id}
    `;
	}
	for (const row of rows) await sql`
      insert into positions (
        id, venue, asset, side, status, leverage, collateral_usd, size_usd, entry_price,
        mark_price, liquidation_price, stop_price, target_price, strategy, opened_at, fees_usd,
        deadline_ms, idempotency_key, payload
      ) values (
        ${row.id}, 'mainnet', ${row.asset}, ${row.side}, 'open', ${row.leverage},
        ${row.collateralUsd}, ${row.sizeUsd}, ${row.entryPrice}, ${row.markPrice},
        ${row.liquidationPrice}, ${row.stopPrice}, ${row.targetPrice}, ${row.strategy},
        to_timestamp(${row.openedAt / 1e3}), ${row.openFeeUsd}, ${0}, ${row.id},
        ${JSON.stringify({
		source: "jupiter",
		tpsl: row.tpsl,
		pnl: row.pnlUsd
	})}::jsonb
      )
      on conflict (id) do update set
        status = 'open', leverage = excluded.leverage, collateral_usd = excluded.collateral_usd,
        size_usd = excluded.size_usd, mark_price = excluded.mark_price,
        liquidation_price = excluded.liquidation_price, payload = excluded.payload, closed_at = null
    `;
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
    where close_reason like 'reconciled:%'
      and closed_at >= date_trunc('day', now() at time zone 'utc')
  `;
	const week = await sql`
    select coalesce(sum(realized_pnl), 0) as pnl from trade_history
    where close_reason like 'reconciled:%' and closed_at >= now() - interval '7 days'
  `;
	const recent = await sql`
    select realized_pnl from trade_history
    where close_reason like 'reconciled:%'
    order by closed_at desc limit 20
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
      where close_reason like 'reconciled:%' and closed_at >= ${policy.authorizationStartedAt}::timestamptz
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
async function recordIntent(sql, input) {
	const id = nid("order");
	await sql`
    insert into orders (id, kind, status, idempotency_key, payload)
    values (${id}, ${input.kind}, ${input.status}, ${input.key}, ${JSON.stringify({
		...input.payload,
		detail: input.detail
	})}::jsonb)
  `;
	await sql`
    insert into executions (id, order_id, venue, status, signature, payload)
    values (
      ${nid("exec")}, ${id}, 'jupiter-mainnet', ${input.status}, ${input.signature ?? null},
      ${JSON.stringify({ broadcast: input.status === "SUBMITTED" || input.status === "EXECUTED" })}::jsonb
    )
  `;
}
async function runTick(sql, bundle) {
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
		maxDrawdownPct: policy.maxDrawdownPct
	});
	if (breaker.trip && breaker.reason && !policy.emergency) {
		policy = {
			...policy,
			engine: "stopped",
			emergency: true,
			haltReason: breaker.reason
		};
		await writePolicy(sql, policy);
		await notify(sql, "danger", "Kill switch", breaker.reason);
		await audit(sql, "kill_switch", breaker.reason);
	}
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
		peakEquityUsd: policy.maxTradingCapitalUsd,
		recentKeys: stats.recentKeys,
		closesThisAuthorization: stats.closes
	});
	const address = (await sql`select address from wallets where id = 'watch'`)[0]?.address ?? null;
	const jupiterOn = await pluginEnabled(sql, "jupiter");
	let headline = plan.notes[0] ?? (plan.haltReason ? plan.haltReason : "Tick complete. No order.");
	for (const action of plan.actions) {
		if (action.type === "close") {
			const key = `close:${action.positionId}:${action.reason}:${Math.floor(now / 9e5)}`;
			if ((await sql`select id from orders where idempotency_key = ${key}`).length) continue;
			await recordIntent(sql, {
				kind: "live_close",
				status: "BLOCKED",
				key,
				detail: `${LIVE_BLOCK_LABEL}. Defensive ${action.reason} for ${action.positionId} was not submitted.`,
				payload: {
					positionId: action.positionId,
					reason: action.reason,
					mark: action.price
				}
			});
			await notify(sql, "warn", LIVE_BLOCK_LABEL, `Close intent ${action.reason} was not broadcast.`);
			continue;
		}
		if ((await sql`select id from orders where idempotency_key = ${action.draft.idempotencyKey}`).length) continue;
		let blocked = `${LIVE_BLOCK_LABEL}. Save a public watch address before a quote can be built.`;
		try {
			assertNoKeyMaterial(process.env);
			blocked = `${LIVE_BLOCK_LABEL}. ${resolveVaultSigner(process.env).reason}`;
		} catch (error) {
			blocked = error instanceof Error ? error.message : LIVE_BLOCK_LABEL;
		}
		const authority = assertTradeAuthority(policy, {
			asset: action.draft.asset,
			leverage: action.draft.leverage,
			collateralUsd: action.draft.collateralUsd,
			mode: "autopilot"
		});
		if (!address || !jupiterOn || authority.length) {
			await recordIntent(sql, {
				kind: "live_intent",
				status: "BLOCKED",
				key: action.draft.idempotencyKey,
				detail: authority[0] ?? blocked,
				payload: { draft: action.draft }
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
			walletAddress: address
		});
		const simulation = built.ok ? await venue.simulate(built.serializedTxBase64) : null;
		await recordIntent(sql, {
			kind: "jupiter_increase",
			status: built.ok && simulation?.passed ? "BLOCKED" : built.ok ? "SIMULATION_FAILED" : "REJECTED",
			key: action.draft.idempotencyKey,
			detail: built.ok ? `${LIVE_BLOCK_LABEL}. ${simulation?.detail ?? "Simulation missing."} Autopilot does not sign.` : built.message,
			payload: built.ok ? {
				serializedTxBase64: built.serializedTxBase64,
				quote: built.quote,
				positionPubkey: built.positionPubkey,
				simulation: simulation?.status ?? "BLOCKED",
				draft: action.draft
			} : { draft: action.draft }
		});
		headline = built.ok ? LIVE_BLOCK_LABEL : built.message;
	}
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
		const intent = plan.actions.some((action) => action.type === "open" && action.draft.asset === row.asset && action.draft.strategy === row.strategy);
		const note = plan.notes.find((line) => line.includes(row.asset) && line.includes(row.strategy));
		const decision = intent ? `${LIVE_BLOCK_LABEL}. Risk approved an unsigned intent. Not executed.` : note ? note : !policy.strategies[row.strategy] ? "Strategy is off." : policy.engine !== "running" ? "Engine is stopped." : "No order.";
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
	if (bundle.jupiterUp) await sql`
      update provider_plugins set status = 'verified', detail = ${bundle.detail}, last_ok_at = now(), updated_at = now()
      where id = 'jupiter' and enabled = true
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
	const fee = await readFee(sql);
	const { source, live, verified } = await liveBook(sql, policy);
	const marks = marksFrom(bundle, Date.now());
	let unrealized = live.length ? 0 : null;
	const positions = live.map((position) => {
		const mark = marks[position.asset]?.ok ? marks[position.asset].price : position.markPrice;
		if (position.pnlUsd != null && unrealized != null) unrealized += position.pnlUsd;
		const distance = mark && mark > 0 && position.liquidationPrice > 0 ? liquidationDistance(mark, position.liquidationPrice, position.side) * 100 : null;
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
			source: "jupiter",
			tpsl: position.tpsl
		};
	});
	const realized = num((await sql`
    select coalesce(sum(realized_pnl), 0) as pnl from trade_history where close_reason like 'reconciled:%'
  `)[0]?.pnl);
	const allocated = positions.reduce((sum, row) => sum + row.collateralUsd, 0);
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
	const trades = address ? await fetchTrades(address) : {
		ok: true,
		detail: "",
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
	const executions = await sql`
    select id, kind, status, payload, created_at from orders
    order by created_at desc limit 8
  `;
	const backtest = (await sql`
    select * from backtest_runs order by created_at desc limit 1
  `)[0];
	const plugins = await sql`
    select id, enabled, status, detail from provider_plugins
  `;
	const ledger = await sql`
    select id, status, detail, usd_amount, sol_amount, signature, created_at
    from billing_ledger order by created_at desc limit 6
  `;
	const auth = policy.emergency ? "Emergency stop. New entries and reopens are blocked. Clearing it does not start the engine." : policy.engine === "running" ? `Signals authorized until ${policy.authorizationExpiresAt ? iso(policy.authorizationExpiresAt) : "—"}. Broadcast remains blocked.` : policy.haltReason ? `Stopped. ${policy.haltReason}` : "Stopped. No new risk will be proposed.";
	const loss = Math.min(0, realized) + (verified && unrealized != null ? Math.min(0, unrealized) : 0);
	const drawdownPct = verified && policy.maxTradingCapitalUsd > 0 ? Math.abs(loss) / policy.maxTradingCapitalUsd * 100 : null;
	const accountLabel = !verified ? "Unverified. No watch address, or Jupiter positions did not answer. Nothing below is account equity." : live.length ? "Open Jupiter collateral plus unrealized P&L. Spot balances are not included." : "Jupiter reports no open position. Spot cash was not queried and is not shown.";
	const feeDue = fee.monthlyUsd + fee.automationFeeUsd;
	return {
		generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		mode: "mainnet",
		network: "solana-mainnet-beta",
		liveExecution: "BLOCKED",
		blockReason: BLOCK_REASON,
		custody: {
			model: "Non-custodial watch",
			delegatedSigner: "BLOCKED",
			disclosure: CUSTODY_DISCLOSURE
		},
		worker: workerStatus(),
		provider: {
			jupiter: bundle.jupiterUp ? "up" : "down",
			candles: bundle.candlesUp ? "up" : "down",
			rpc: g.__jgRpc ?? "unknown",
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
				tradeable: price != null && price > 0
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
				label: accountLabel
			},
			source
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
				at: iso(row.created_at)
			};
		}),
		providers: PROVIDER_CATALOG.map((spec) => {
			const row = plugins.find((item) => item.id === spec.id);
			return {
				...spec,
				enabled: row ? Boolean(row.enabled) : spec.id === "jupiter",
				status: row?.status ?? "unknown",
				detail: row?.detail ?? spec.description
			};
		}),
		billing: {
			...fee,
			blocker: feeDue <= 0 ? "No platform fee is configured. Jupiter, network, and provider fees are still separate and are not platform revenue." : fee.treasury ? null : "BLOCKED — treasury address is not configured. Quotes cannot be credited.",
			rows: ledger.map((row) => ({
				id: String(row.id),
				status: String(row.status),
				detail: String(row.detail),
				usd: row.usd_amount == null ? null : num(row.usd_amount),
				sol: row.sol_amount == null ? null : num(row.sol_amount),
				signature: row.signature ? String(row.signature) : null,
				at: iso(row.created_at)
			}))
		},
		study: backtest ? {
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
	if (leverageLimit > 5 && (!advanced || !confirmed)) throw new Error("Autopilot leverage above 5x needs the high-risk phrase.");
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
		maxTradingCapitalUsd: clamp(patch.maxTradingCapitalUsd ?? current.maxTradingCapitalUsd, 50, 1e6),
		maxCollateralPerPositionUsd: clamp(patch.maxCollateralPerPositionUsd ?? current.maxCollateralPerPositionUsd, 10, 1e6),
		collateralLimitUsd: clamp(patch.collateralLimitUsd ?? current.collateralLimitUsd, 50, 1e6),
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
		minLiquidationDistancePct: clamp(patch.minLiquidationDistancePct ?? current.minLiquidationDistancePct, .2, 80),
		minConfidence: clamp(patch.minConfidence ?? current.minConfidence, .35, .95),
		cooldownAfterCloseMinutes: Math.round(clamp(patch.cooldownAfterCloseMinutes ?? current.cooldownAfterCloseMinutes, 0, 10080)),
		cooldownAfterLossMinutes: Math.round(clamp(patch.cooldownAfterLossMinutes ?? current.cooldownAfterLossMinutes, 0, 10080)),
		reopen: patch.reopen ?? current.reopen
	};
	if (next.maxCollateralPerPositionUsd > next.maxTradingCapitalUsd) next.maxCollateralPerPositionUsd = next.maxTradingCapitalUsd;
	if (next.collateralLimitUsd > next.maxTradingCapitalUsd) next.collateralLimitUsd = next.maxTradingCapitalUsd;
	if (next.weeklyLossLimitUsd < next.dailyLossLimitUsd) next.weeklyLossLimitUsd = next.dailyLossLimitUsd;
	await writePolicy(sql, next);
	await audit(sql, "policy", `User capital ${next.maxTradingCapitalUsd}. Autopilot cap ${next.leverageLimit}x. Reopen ${next.reopen}.`);
	return loadDesk();
}
async function startEngine() {
	const sql = await getSql();
	await ensureDefaults(sql);
	const policy = await readPolicy(sql);
	if (policy.emergency) throw new Error("Clear the emergency stop before arming. It will not resume by itself.");
	const now = /* @__PURE__ */ new Date();
	await writePolicy(sql, {
		...policy,
		engine: "running",
		haltReason: null,
		authorizationStartedAt: now.toISOString(),
		authorizationExpiresAt: new Date(now.getTime() + 864e5).toISOString()
	});
	await audit(sql, "start", "Signal engine armed for 24 hours. Live broadcast remains blocked without a signer.");
	await notify(sql, "info", "Signals armed", "Risk can approve intents. Nothing is broadcast until you sign and mainnet confirms.");
	return loadDesk();
}
async function stopEngine() {
	const sql = await getSql();
	await writePolicy(sql, {
		...await readPolicy(sql),
		engine: "stopped"
	});
	await audit(sql, "stop", "Signal engine stopped. Open Jupiter positions were not touched.");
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
	await audit(sql, "emergency", "Emergency shutdown. Entries and reopens blocked. No collateral was moved.");
	await notify(sql, "danger", "Emergency stop", "New risk is blocked. Close transactions still need your signature.");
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
	await audit(sql, "wallet", `Watching ${clean}. Public address only. No signing authority was granted.`);
	return loadDesk();
}
var proposalHits = [];
function hitLimit() {
	const now = Date.now();
	while (proposalHits.length && now - proposalHits[0] > 6e4) proposalHits.shift();
	if (proposalHits.length >= 8) throw new Error("Too many Jupiter requests. Wait a minute.");
	proposalHits.push(now);
}
async function proposeTrade(input) {
	hitLimit();
	const sql = await getSql();
	await ensureDefaults(sql);
	if (!await pluginEnabled(sql, "jupiter")) throw new Error("Jupiter is disabled in your provider list.");
	const wallet = await sql`select address from wallets where id = 'watch'`;
	if (!wallet[0]) throw new Error("Save a public watch address before requesting a Jupiter transaction.");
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
			ok: true
		},
		book,
		tradesToday: stats.tradesToday
	});
	if (!decision.ok) throw new Error(decision.reasons.join(" "));
	assertNoKeyMaterial(process.env);
	const signer = resolveVaultSigner(process.env);
	const authority = assertTradeAuthority(policy, {
		...input,
		mode: "manual"
	});
	if (authority.length) throw new Error(authority.join(" "));
	const minute = Math.floor(Date.now() / 6e4);
	const idempotencyKey = `manual:${input.asset}:${input.side}:${input.collateralUsd}:${input.leverage}:${minute}`;
	const claim = claimIdempotency((await sql`
    select idempotency_key from orders where idempotency_key = ${idempotencyKey}
  `).map((row) => row.idempotency_key), idempotencyKey);
	if (!claim.ok) throw new Error(`${claim.reason} Nothing new was sent to Jupiter.`);
	const venue = getVenue();
	const result = await venue.increase({
		asset: input.asset,
		side: input.side,
		collateralUsd: input.collateralUsd,
		leverage: input.leverage,
		slippageBps: policy.maxSlippageBps,
		walletAddress: wallet[0].address
	});
	if (!result.ok) {
		await recordIntent(sql, {
			kind: "jupiter_increase",
			status: "REJECTED",
			key: idempotencyKey,
			detail: result.message,
			payload: {
				asset: input.asset,
				side: input.side
			}
		});
		await audit(sql, "proposal_rejected", result.message);
		throw new Error(result.message);
	}
	const quotePrice = result.quote ? usdFromProvider(result.quote.averagePriceUsd, "raw6") : null;
	if (quotePrice && market.stats.price > 0 && Math.abs(quotePrice - market.stats.price) / market.stats.price > .03) {
		await recordIntent(sql, {
			kind: "jupiter_increase",
			status: "REJECTED",
			key: `${idempotencyKey}:stale`,
			detail: "Quote price moved more than 3% from the fresh mark. Build was discarded. Not submitted.",
			payload: { quote: result.quote }
		});
		throw new Error("Quote moved more than 3% from the mark. Nothing was submitted.");
	}
	const simulation = await venue.simulate(result.serializedTxBase64);
	if (!simulation.passed || simulation.executable) {
		await recordIntent(sql, {
			kind: "jupiter_increase",
			status: simulation.status,
			key: idempotencyKey,
			detail: simulation.detail,
			payload: {
				quote: result.quote,
				simulation: simulation.status
			}
		});
		throw new Error(simulation.detail);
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
			side: input.side
		}
	});
	await audit(sql, "proposal", `Unsigned ${input.side} ${input.asset} passed simulation. No signature. Not broadcast.`);
	return loadDesk();
}
async function requestProtect(input) {
	hitLimit();
	const sql = await getSql();
	const wallet = await sql`select address from wallets where id = 'watch'`;
	if (!wallet[0]) throw new Error("A public watch address is required.");
	const built = await getVenue().tpsl({
		walletAddress: wallet[0].address,
		positionPubkey: input.positionPubkey,
		triggerPriceUsd: input.triggerPriceUsd,
		requestType: input.requestType
	});
	const id = nid("tpsl");
	if (!built.ok) {
		await recordIntent(sql, {
			kind: "jupiter_tpsl",
			status: "REJECTED",
			key: id,
			detail: built.message,
			payload: input
		});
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
			requestType: input.requestType
		}
	});
	await audit(sql, "tpsl", `Unsigned ${input.requestType} stored for ${input.positionPubkey}. Not active yet.`);
	return loadDesk();
}
async function closeLivePosition(positionPubkey) {
	hitLimit();
	const sql = await getSql();
	const policy = await readPolicy(sql);
	const built = await getVenue().decrease({
		positionPubkey,
		entirePosition: true,
		slippageBps: policy.maxSlippageBps
	});
	const id = nid("close");
	if (!built.ok) {
		await recordIntent(sql, {
			kind: "jupiter_decrease",
			status: "REJECTED",
			key: id,
			detail: built.message,
			payload: { positionPubkey }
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
			quote: built.quote
		}
	});
	await audit(sql, "close_built", `Unsigned close for ${positionPubkey}. Not submitted.`);
	return loadDesk();
}
async function closeAllLive() {
	hitLimit();
	const sql = await getSql();
	const wallet = await sql`select address from wallets where id = 'watch'`;
	if (!wallet[0]) throw new Error("Save a public watch address first. Nothing was closed.");
	const built = await getVenue().closeAll(wallet[0].address);
	const id = nid("closeall");
	if (!built.ok) {
		await recordIntent(sql, {
			kind: "jupiter_close_all",
			status: "REJECTED",
			key: id,
			detail: built.message,
			payload: {}
		});
		throw new Error(built.message);
	}
	await recordIntent(sql, {
		kind: "jupiter_close_all",
		status: "AWAITING_SIGNATURE",
		key: id,
		detail: `${built.txs.length} unsigned close transaction(s). Positions stay open until each is signed and reconciled.`,
		payload: {
			txs: built.txs,
			blockhash: built.blockhash,
			serializedTxBase64: built.txs[0]?.serializedTxBase64 ?? null
		}
	});
	await audit(sql, "close_all", `Built ${built.txs.length} unsigned close transaction(s). None submitted.`);
	return loadDesk();
}
async function submitSignature(input) {
	const signature = assertSolanaSignature(input.signature);
	const sql = await getSql();
	if (!await pluginEnabled(sql, "solana-rpc")) throw new Error("Solana RPC is disabled. Confirmation is blocked.");
	const order = (await sql`select * from orders where id = ${input.orderId}`)[0];
	if (!order) throw new Error("Unknown order.");
	const payload = asObject(order.payload);
	const receipt = await getVenue().confirm(signature);
	g.__jgRpc = "up";
	if (!receipt.found) {
		await sql`update orders set status = 'SUBMITTED', payload = ${JSON.stringify({
			...payload,
			signature,
			detail: "Submitted. Not confirmed on mainnet yet."
		})}::jsonb where id = ${input.orderId}`;
		await audit(sql, "submitted", `${signature} not found yet. Not executed.`);
		throw new Error("Signature is not on mainnet yet. Status is SUBMITTED, not executed.");
	}
	if (receipt.err) {
		await sql`update orders set status = 'FAILED', payload = ${JSON.stringify({
			...payload,
			signature,
			detail: receipt.err
		})}::jsonb where id = ${input.orderId}`;
		await audit(sql, "failed", receipt.err);
		throw new Error(`Mainnet transaction failed: ${receipt.err}`);
	}
	const wallet = await sql`select address from wallets where id = 'watch'`;
	const remote = wallet[0] ? await getVenue().positions(wallet[0].address) : {
		ok: false,
		detail: "No wallet.",
		rows: []
	};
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
		reconciled
	});
	await sql`update orders set status = ${status}, payload = ${JSON.stringify({
		...payload,
		signature,
		detail: status === "EXECUTED" ? "Confirmed and reconciled with Jupiter." : "Confirmed on mainnet. Jupiter position book does not match yet."
	})}::jsonb where id = ${input.orderId}`;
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
		const pnl = usdFromProvider(asObject(payload.quote).pnlAfterFeesUsd, "raw6");
		if (pnl != null) await sql`
        insert into trade_history (
          id, position_id, asset, side, strategy, realized_pnl, fees_usd, opened_at, closed_at, close_reason
        ) values (
          ${nid("trade")}, ${expected || input.orderId}, ${String(payload.asset ?? "SOL")},
          ${String(payload.side ?? "long")}, 'jupiter', ${pnl}, ${0}, now(), now(), ${"reconciled:decrease"}
        )
      `;
	}
	await audit(sql, "executed", `${signature} confirmed and reconciled.`);
	await notify(sql, "info", "Executed", "Mainnet confirmation matched the Jupiter position book.");
	return loadDesk();
}
async function relaySigned(input) {
	const sql = await getSql();
	const rows = await sql`select kind from orders where id = ${input.orderId}`;
	if (!rows[0]) throw new Error("Unknown order.");
	const kind = String(rows[0].kind);
	const relayed = await relaySignedTransaction({
		action: kind.includes("decrease") || kind.includes("close") ? "decrease-position" : kind.includes("tpsl") ? "create-tpsl" : "increase-position",
		serializedTxBase64: input.signedTxBase64.trim()
	});
	if (!relayed.ok) throw new Error(relayed.message);
	await audit(sql, "relay", `Jupiter returned txid ${relayed.txid}. Confirmation still required.`);
	return submitSignature({
		orderId: input.orderId,
		signature: relayed.txid
	});
}
async function setProviderEnabled(input) {
	const spec = providerSpec(input.id);
	if (!spec) throw new Error("Unknown provider.");
	const sql = await getSql();
	await ensureDefaults(sql);
	const status = input.enabled ? spec.id === "gemini" ? "blocked" : "unknown" : "disabled";
	const detail = spec.id === "gemini" && input.enabled ? "Enabled, but not connected. Keys are not stored without a KMS." : input.enabled ? "Enabled. Run the connection test." : "Disabled by the operator.";
	await sql`
    insert into provider_plugins (id, enabled, status, detail, updated_at)
    values (${spec.id}, ${input.enabled}, ${status}, ${detail}, now())
    on conflict (id) do update set enabled = excluded.enabled, status = excluded.status, detail = excluded.detail, updated_at = now()
  `;
	await audit(sql, "provider", `${spec.name} ${input.enabled ? "enabled" : "disabled"}.`);
	return loadDesk();
}
async function testProvider(id) {
	const spec = providerSpec(id);
	if (!spec) throw new Error("Unknown provider.");
	const sql = await getSql();
	await ensureDefaults(sql);
	if (!await pluginEnabled(sql, id)) throw new Error(`${spec.name} is off. Enable it before testing.`);
	let result = {
		ok: false,
		detail: "No test."
	};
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
async function saveFees(patch) {
	const sql = await getSql();
	await ensureDefaults(sql);
	const current = await readFee(sql);
	let treasury = patch.treasury === void 0 ? current.treasury : patch.treasury;
	if (treasury) treasury = assertPublicAddress(treasury);
	const next = {
		planName: (patch.planName ?? current.planName).slice(0, 40),
		monthlyUsd: clamp(patch.monthlyUsd ?? current.monthlyUsd, 0, 1e5),
		tradingFeeBps: Math.round(clamp(patch.tradingFeeBps ?? current.tradingFeeBps, 0, 100)),
		automationFeeUsd: clamp(patch.automationFeeUsd ?? current.automationFeeUsd, 0, 1e5),
		treasury,
		note: current.note
	};
	await sql`
    insert into fee_config (id, payload, updated_at) values ('desk', ${JSON.stringify(next)}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;
	await audit(sql, "fees", `Fee schedule updated for new quotes only. Trading capital was not changed.`);
	return loadDesk();
}
async function createFeeQuote() {
	const sql = await getSql();
	const fee = await readFee(sql);
	const usd = fee.monthlyUsd + fee.automationFeeUsd;
	const solPrice = (await loadBundle()).markets.find((row) => row.spec.asset === "SOL")?.stats?.price ?? null;
	const reference = `jg_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
	if (!(usd > 0)) {
		await sql`
      insert into billing_ledger (id, kind, status, usd_amount, reference, detail, payload)
      values (${nid("bill")}, 'platform_fee', 'NOT_REQUIRED', 0, ${reference},
        'No platform fee is due. This is not Jupiter or network fee revenue.', '{}'::jsonb)
    `;
		return loadDesk();
	}
	if (!solPrice || solPrice <= 0) throw new Error("No fresh Jupiter SOL price. Quote refused.");
	if (!fee.treasury) {
		await sql`
      insert into billing_ledger (id, kind, status, usd_amount, sol_usd_rate, rate_source, rate_at, reference, detail)
      values (
        ${nid("bill")}, 'platform_fee', 'BLOCKED', ${usd}, ${solPrice}, 'jupiter-market-stats', now(), ${reference},
        'BLOCKED — treasury is not set. Nothing was credited.'
      )
    `;
		throw new Error("Treasury is not configured. The quote was stored as blocked and was not credited.");
	}
	const sol = usd / solPrice;
	await sql`
    insert into billing_ledger (
      id, kind, status, usd_amount, sol_amount, sol_usd_rate, rate_source, rate_at, reference, detail, payload
    ) values (
      ${nid("bill")}, 'platform_fee', 'AWAITING_PAYMENT', ${usd}, ${sol}, ${solPrice}, 'jupiter-market-stats', now(),
      ${reference},
      ${`Pay ${sol.toFixed(6)} SOL to ${fee.treasury}. Reference ${reference}. Not credited until mainnet confirms the transfer.`},
      ${JSON.stringify({
		treasury: fee.treasury,
		lamports: Math.ceil(sol * 1e9),
		agreement: fee
	})}::jsonb
    )
  `;
	await audit(sql, "fee_quote", `SOL quote ${sol} at ${solPrice}. Not paid.`);
	return loadDesk();
}
async function verifyFeePayment(input) {
	const signature = assertSolanaSignature(input.signature);
	const sql = await getSql();
	if (!await pluginEnabled(sql, "solana-rpc")) throw new Error("Solana RPC is disabled.");
	const row = (await sql`
    select * from billing_ledger where reference = ${input.reference}
  `)[0];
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
	if (await readTransferLamports(signature, treasury) < need) {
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
async function readTransferLamports(signature, treasury) {
	const instructions = (await (await fetch("https://api.mainnet-beta.solana.com", {
		method: "POST",
		signal: AbortSignal.timeout(12e3),
		headers: { "content-type": "application/json" },
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method: "getTransaction",
			params: [signature, {
				encoding: "jsonParsed",
				commitment: "confirmed",
				maxSupportedTransactionVersion: 0
			}]
		})
	})).json()).result?.transaction?.message?.instructions ?? [];
	let lamports = 0;
	for (const item of instructions) {
		const ix = item;
		if (ix.program === "system" && ix.parsed?.type === "transfer" && ix.parsed.info?.destination === treasury) lamports += Number(ix.parsed.info.lamports ?? 0);
	}
	return lamports;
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
      ${result.pnl}, ${result.maxDrawdownPct}, ${`historical-study:${rows[0]?.source ?? "candles"}`}
    )
  `;
	return loadDesk();
}
export { clearEmergency, closeAllLive, closeLivePosition, createFeeQuote, emergencyStop, ensureWorker, loadDesk, proposeTrade, relaySigned, requestProtect, runStoredBacktest, saveFees, savePolicy, setProviderEnabled, setWatchWallet, startEngine, stopEngine, submitSignature, testProvider, verifyFeePayment, workerStatus };
