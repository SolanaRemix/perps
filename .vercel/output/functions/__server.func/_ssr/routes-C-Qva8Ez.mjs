import { o as __toESM } from "../_runtime.mjs";
import { d as require_jsx_runtime, f as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as House, c as Activity, i as Radio, o as ChartColumn, r as Settings, s as ArrowLeftRight, t as Wallet } from "../_libs/lucide-react.mjs";
import { a as object, i as number, n as boolean, o as string, t as _enum } from "../_libs/zod.mjs";
import { a as ResponsiveContainer, i as Area, n as YAxis, o as Tooltip, r as XAxis, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { d as liquidationDistance, f as liquidationPrice, h as reviewEntry, m as planningPrice, p as openFeeUsd, r as HIGH_RISK_PHRASE, s as STRATEGY_CATALOG } from "./types-CuwfhZyN.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-C-Qva8Ez.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var asset = _enum([
	"SOL",
	"ETH",
	"BTC"
]);
var side = _enum(["long", "short"]);
var strategy = _enum([
	"trend",
	"ema",
	"rsi",
	"vwap",
	"momentum",
	"volume",
	"volatility",
	"mtf",
	"ai"
]);
var policyPatch = object({
	strategies: object({
		trend: boolean().optional(),
		ema: boolean().optional(),
		rsi: boolean().optional(),
		vwap: boolean().optional(),
		momentum: boolean().optional(),
		volume: boolean().optional(),
		volatility: boolean().optional(),
		mtf: boolean().optional(),
		ai: boolean().optional()
	}).optional(),
	markets: object({
		SOL: boolean().optional(),
		ETH: boolean().optional(),
		BTC: boolean().optional()
	}).optional(),
	maxTradingCapitalUsd: number().optional(),
	maxCollateralPerPositionUsd: number().optional(),
	collateralLimitUsd: number().optional(),
	leverageLimit: number().optional(),
	advancedLeverageAuthorized: boolean().optional(),
	highRiskPhrase: string().max(80).optional(),
	dailyLossLimitUsd: number().optional(),
	weeklyLossLimitUsd: number().optional(),
	maxOpenPositions: number().optional(),
	maxMarketExposureUsd: number().optional(),
	maxDrawdownPct: number().optional(),
	maxConsecutiveLosses: number().optional(),
	maxSlippageBps: number().optional(),
	minLiquidityUsd: number().optional(),
	maxDailyTrades: number().optional(),
	minLiquidationDistancePct: number().optional(),
	minConfidence: number().optional(),
	cooldownAfterCloseMinutes: number().optional(),
	cooldownAfterLossMinutes: number().optional(),
	reopen: _enum(["off", "conditional"]).optional()
});
var trade = object({
	asset,
	side,
	collateralUsd: number().positive().max(1e6),
	leverage: number().min(1.1).max(250),
	highRiskPhrase: string().max(80).optional()
});
var getDesk = createServerFn({ method: "GET" }).handler(createSsrRpc("26ac398b0e143d0d08c62035a8a2bc3671012b7fe242f1cb5e92ecd448c433a8"));
var updatePolicy = createServerFn({ method: "POST" }).validator((input) => policyPatch.parse(input)).handler(createSsrRpc("7644310eb99a5d91bed3ae2b4755d55a1ce0c9d2cdb105bf99f0c857fa8e9af8"));
var startAutopilot = createServerFn({ method: "POST" }).handler(createSsrRpc("2de86ef72b4eaa5cdcb9222f2a9302a2fd59661f676d6a7f9f799a9148cdd8db"));
var stopAutopilot = createServerFn({ method: "POST" }).handler(createSsrRpc("233eb96240e8d41ac8865cf857224dee1f0076f219dab9247bca038ca58a75f3"));
var tripEmergency = createServerFn({ method: "POST" }).handler(createSsrRpc("88c6db0646ba2e383d3a7c7e12f6dd67b35a8a6962dbc5bae2c040232b729450"));
var liftEmergency = createServerFn({ method: "POST" }).handler(createSsrRpc("23d4e672669d4417d4d0671de09896034856ff348a779b2620e762cf85763c0c"));
var closeAll = createServerFn({ method: "POST" }).handler(createSsrRpc("12134aecc7b7cac6439e5bd9df384a27aefcfc8f3f78352a3b06c67d7253abd0"));
var closeOne = createServerFn({ method: "POST" }).validator((input) => object({ positionPubkey: string().min(32).max(64) }).parse(input)).handler(createSsrRpc("fdedc33ce9ef33f4f51b2e789027e5d1ea761b712209f44e678928a0e3552120"));
var protectPosition = createServerFn({ method: "POST" }).validator((input) => object({
	positionPubkey: string().min(32).max(64),
	triggerPriceUsd: number().positive(),
	requestType: _enum(["tp", "sl"])
}).parse(input)).handler(createSsrRpc("067a9cbeebd28a5c5ce596a13b008b16bf29e70c96aeab513e9f7fa6c51c0bd5"));
var saveWallet = createServerFn({ method: "POST" }).validator((input) => object({ address: string().max(120).nullable() }).parse(input)).handler(createSsrRpc("be7e49e2424345bb444f3a69f16168e08bc15326b70b27aa3aa727b99b00a238"));
var requestProposal = createServerFn({ method: "POST" }).validator((input) => trade.parse(input)).handler(createSsrRpc("f6aa87f07c4ea06de0c5f1b964a39e98edd9489d9a65e5f159fad689082485c2"));
var submitSignature = createServerFn({ method: "POST" }).validator((input) => object({
	orderId: string().min(4).max(80),
	signature: string().min(32).max(120)
}).parse(input)).handler(createSsrRpc("31696077d859e7fdf2bb03db8025a3be30b92546712eb2313ab1b2e35da3cb3c"));
createServerFn({ method: "POST" }).validator((input) => object({
	orderId: string().min(4).max(80),
	signedTxBase64: string().min(32).max(2e4)
}).parse(input)).handler(createSsrRpc("d3aa2aa47f9f4bb28226748c41f9ec7949bf480f90c36bcd40ecac426692f342"));
var runBacktest = createServerFn({ method: "POST" }).validator((input) => object({
	asset,
	strategy
}).parse(input)).handler(createSsrRpc("1bf3c650d9bd501dd21892bb30e6aa89015c221d56b11194a9384ef564ced4f4"));
var setProvider = createServerFn({ method: "POST" }).validator((input) => object({
	id: string().max(40),
	enabled: boolean()
}).parse(input)).handler(createSsrRpc("f31cf59b92a2c58ec5b4a74581fd8a8be58f70dec8deffc314892d17211f7d73"));
var testProvider = createServerFn({ method: "POST" }).validator((input) => object({ id: string().max(40) }).parse(input)).handler(createSsrRpc("616968d780fbaaf52a8dcde221774bda64fae3a07b794022b6a88504e2c411a7"));
var saveFees = createServerFn({ method: "POST" }).validator((input) => object({
	planName: string().max(40).optional(),
	monthlyUsd: number().optional(),
	tradingFeeBps: number().optional(),
	automationFeeUsd: number().optional(),
	treasury: string().max(64).nullable().optional()
}).parse(input)).handler(createSsrRpc("8952c2922f6e8777693452ce6e2a139e33d3e58cccd2ffab96bc374233f76529"));
var quoteFee = createServerFn({ method: "POST" }).handler(createSsrRpc("12749c4e38b0e5dc5d0b7e21a1a3ed18306a2c2d826ee54307859cbaa940397c"));
var verifyFee = createServerFn({ method: "POST" }).validator((input) => object({
	reference: string().min(4).max(80),
	signature: string().min(32).max(120)
}).parse(input)).handler(createSsrRpc("07ad4465ffd58bd28f80e5f34fafef66640c9834df6b9b0055aa9e540650ea3e"));
var TABS = [
	{
		id: "home",
		label: "Home",
		icon: House
	},
	{
		id: "trade",
		label: "Trade",
		icon: ArrowLeftRight
	},
	{
		id: "auto",
		label: "Auto",
		icon: Activity
	},
	{
		id: "signal",
		label: "Signal",
		icon: Radio
	},
	{
		id: "stats",
		label: "Stats",
		icon: ChartColumn
	},
	{
		id: "wallet",
		label: "Wallet",
		icon: Wallet
	},
	{
		id: "setup",
		label: "Setup",
		icon: Settings
	}
];
function money(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	return `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}
function price(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	const digits = n >= 1e3 ? 1 : n >= 1 ? 2 : 4;
	return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
function tone(n) {
	if (n == null || !Number.isFinite(n) || n === 0) return "text-fg";
	return n > 0 ? "text-up" : "text-down";
}
var primaryBtn = "inline-flex h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-ink disabled:opacity-40";
var quietBtn = "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface-2/80 px-4 text-sm font-medium text-fg disabled:opacity-40";
var dangerBtn = "inline-flex h-11 items-center justify-center rounded-md bg-down px-4 text-sm font-medium text-fg disabled:opacity-40";
var fieldClass = "mt-1 h-11 w-full rounded-md border border-line bg-bg/70 px-3 font-mono text-fg outline-none focus:border-accent";
function Panel({ title, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass rounded-xl p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-medium text-muted",
				children: title
			}), hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-subtle",
				children: hint
			}) : null]
		}), children]
	});
}
function Field({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: fieldClass,
			inputMode: "decimal",
			value: Number.isFinite(value) ? value : 0,
			onChange: (event) => onChange(Number(event.target.value))
		})]
	});
}
function Stat({ label, value, detail, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass rounded-xl p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-subtle",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `mt-1 font-mono text-xl ${className ?? "text-fg"}`,
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: detail
			})
		]
	});
}
function bookPositions(rows) {
	return rows.flatMap((row) => {
		if (row.asset !== "SOL" && row.asset !== "ETH" && row.asset !== "BTC") return [];
		if (row.side !== "long" && row.side !== "short") return [];
		return [{
			id: row.id,
			asset: row.asset,
			side: row.side,
			leverage: row.leverage,
			collateralUsd: row.collateralUsd,
			sizeUsd: row.sizeUsd,
			entryPrice: row.entryPrice,
			stopPrice: row.stopPrice ?? row.entryPrice,
			targetPrice: row.targetPrice ?? row.entryPrice,
			liquidationPrice: row.liquidationPrice,
			strategy: "trend",
			openedAt: Date.parse(row.openedAt) || 0,
			deadline: 0,
			openFeeUsd: 0,
			idempotencyKey: row.id
		}];
	});
}
function DeskApp() {
	const [tab, setTab] = (0, import_react.useState)("home");
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [asset, setAsset] = (0, import_react.useState)("SOL");
	const [side, setSide] = (0, import_react.useState)("long");
	const [collateral, setCollateral] = (0, import_react.useState)(100);
	const [leverage, setLeverage] = (0, import_react.useState)(2);
	const [slippageBps, setSlippageBps] = (0, import_react.useState)(30);
	const [phrase, setPhrase] = (0, import_react.useState)("");
	const [walletInput, setWalletInput] = (0, import_react.useState)("");
	const [signature, setSignature] = (0, import_react.useState)("");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [feeSig, setFeeSig] = (0, import_react.useState)("");
	const [feeRef, setFeeRef] = (0, import_react.useState)("");
	const [draft, setDraft] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let stop = false;
		const pull = () => {
			getDesk().then((next) => {
				if (stop) return;
				setDesk(next);
				setError(null);
				setDraft((prev) => prev ?? next.policy);
				setSlippageBps((prev) => prev > 0 ? prev : next.policy.maxSlippageBps);
				if (!orderId && next.executions[0]) setOrderId(next.executions[0].id);
			}).catch((err) => {
				if (!stop) setError(err instanceof Error ? err.message : "Desk unavailable");
			});
		};
		pull();
		const timer = setInterval(pull, 12e3);
		return () => {
			stop = true;
			clearInterval(timer);
		};
	}, [orderId]);
	async function run(fn) {
		setPending(true);
		try {
			const next = await fn();
			setDesk(next);
			setDraft(next.policy);
			setError(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Request failed");
		} finally {
			setPending(false);
		}
	}
	const market = desk?.markets.find((row) => row.asset === asset);
	const policy = draft ?? desk?.policy ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 border-b border-line/80 bg-bg/75 backdrop-blur-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs tracking-wide text-subtle",
						children: "JLP · Solana mainnet"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-lg font-semibold tracking-tight",
						children: "Jupiter Gods"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full border border-line bg-surface/70 px-3 py-1 text-xs text-accent",
							children: "Mainnet marks"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full border border-warn/40 bg-surface/70 px-3 py-1 text-xs text-warn",
							children: desk?.liveExecution === "READY" ? "Live ready" : "Live blocked"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "mx-auto hidden max-w-6xl gap-1 px-4 pb-3 md:flex",
					children: TABS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
						item,
						on: tab === item.id,
						onClick: () => setTab(item.id)
					}, item.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 pb-28 md:pb-10",
				children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-down/40 bg-surface/80 px-4 py-3 text-sm text-down",
					children: error
				}) : null, !desk || !policy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Reading Jupiter mainnet. No simulated book is shown as an account."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					tab === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
						desk,
						onTrade: () => setTab("trade"),
						onKill: () => void run(() => tripEmergency())
					}) : null,
					tab === "trade" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trade, {
						desk,
						policy,
						asset,
						side,
						collateral,
						leverage,
						slippageBps,
						phrase,
						market,
						pending,
						setAsset,
						setSide,
						setCollateral,
						setLeverage,
						setSlippageBps,
						setPhrase,
						onQuote: () => void run(() => requestProposal({ data: {
							asset,
							side,
							collateralUsd: collateral,
							leverage,
							highRiskPhrase: phrase
						} })),
						onClose: () => void run(() => closeAll()),
						onCloseOne: (id) => void run(() => closeOne({ data: { positionPubkey: id } })),
						onProtect: (id, requestType) => void run(() => protectPosition({ data: {
							positionPubkey: id,
							requestType,
							triggerPriceUsd: market?.price ? market.price * (requestType === "tp" ? 1.03 : .97) : 1
						} }))
					}) : null,
					tab === "auto" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Auto, {
						desk,
						policy,
						pending,
						setPolicy: setDraft,
						onStart: () => void run(() => startAutopilot()),
						onStop: () => void run(() => stopAutopilot()),
						onEmergency: () => void run(() => tripEmergency()),
						onClear: () => void run(() => liftEmergency()),
						onToggle: (id) => setDraft({
							...policy,
							strategies: {
								...policy.strategies,
								[id]: !policy.strategies[id]
							}
						}),
						onSave: () => void run(() => updatePolicy({ data: policy }))
					}) : null,
					tab === "signal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Signals, { desk }) : null,
					tab === "stats" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, {
						desk,
						pending,
						onStudy: () => void run(() => runBacktest({ data: {
							asset,
							strategy: "trend"
						} }))
					}) : null,
					tab === "wallet" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletTab, {
						desk,
						pending,
						walletInput,
						setWalletInput,
						signature,
						setSignature,
						orderId,
						setOrderId,
						onWallet: () => void run(() => saveWallet({ data: { address: walletInput || null } })),
						onClearWallet: () => void run(() => saveWallet({ data: { address: null } })),
						onConfirm: () => void run(() => submitSignature({ data: {
							orderId,
							signature
						} }))
					}) : null,
					tab === "setup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Setup, {
						desk,
						pending,
						feeRef,
						setFeeRef,
						feeSig,
						setFeeSig,
						onProvider: (id, enabled) => void run(() => setProvider({ data: {
							id,
							enabled
						} })),
						onTest: (id) => void run(() => testProvider({ data: { id } })),
						onFees: (patch) => void run(() => saveFees({ data: patch })),
						onQuote: () => void run(() => quoteFee()),
						onVerify: () => void run(() => verifyFee({ data: {
							reference: feeRef,
							signature: feeSig
						} }))
					}) : null
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "nav-safe fixed inset-x-0 bottom-0 z-20 border-t border-line/80 bg-bg/80 backdrop-blur-xl md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const on = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `flex h-14 flex-col items-center justify-center gap-1 text-xs ${on ? "text-accent" : "text-muted"}`,
							onClick: () => setTab(item.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 16 }), item.label]
						}, item.id);
					})
				})
			})
		]
	});
}
function NavButton({ item, on, onClick }) {
	const Icon = item.icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: `inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm ${on ? "bg-accent text-accent-ink" : "text-muted hover:bg-surface"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 15 }), item.label]
	});
}
function Home({ desk, onTrade, onKill }) {
	const sol = desk.markets.find((row) => row.asset === "SOL");
	const chart = (desk.series.SOL ?? []).map((point) => ({
		t: point.t,
		c: point.c
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-warn/40 bg-surface/70 px-4 py-3 text-sm text-warn",
			children: desk.blockReason
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3 sm:grid-cols-3",
			children: desk.markets.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "glass rounded-xl p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: row.asset
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: `text-sm ${tone(row.change24h)}`,
							children: row.change24h == null ? "—" : `${row.change24h.toFixed(2)}%`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-mono text-3xl",
						children: price(row.price)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-subtle",
						children: row.observedAt ? `Jupiter mark · ${row.agreement}` : "Mark unavailable"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted",
						children: [
							"Vol ",
							money(row.volume24h),
							" · max ",
							row.maxLeverage,
							"x"
						]
					})
				]
			}, row.asset))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Authorized capital",
					value: money(desk.capital.authorizedUsd),
					detail: "Hard limit. Not wallet equity."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Account equity",
					value: desk.capital.account.verified && desk.capital.account.equityUsd != null ? money(desk.capital.account.equityUsd) : "Unverified",
					detail: desk.capital.account.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Authorized remainder",
					value: money(desk.capital.availableUsd),
					detail: "Inside your cap. Not free wallet cash."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Free cash",
					value: "Not read",
					detail: "Spot balances are not queried and are not shown as cash."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Locked margin",
					value: money(desk.capital.allocatedUsd),
					detail: "Open Jupiter collateral only."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Unrealized",
					value: money(desk.capital.unrealizedUsd),
					detail: desk.capital.unrealizedUsd == null ? "No verified open book." : "From Jupiter positions.",
					className: tone(desk.capital.unrealizedUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Realized",
					value: money(desk.capital.realizedUsd),
					detail: "Reconciled closes only.",
					className: tone(desk.capital.realizedUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Drawdown",
					value: desk.capital.drawdownPct == null ? "Unverified" : `${desk.capital.drawdownPct.toFixed(2)}%`,
					detail: `Cap ${desk.policy.maxDrawdownPct}%. From reconciled loss only.`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Engine",
					value: desk.policy.emergency ? "Kill switch" : desk.policy.engine === "running" ? "Armed" : "Stopped",
					detail: desk.worker.lastNote ?? "Worker note unavailable."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Authorization",
					value: desk.custody.delegatedSigner,
					detail: desk.authorization
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Live execution",
					value: desk.liveExecution,
					detail: "A passing simulation is still not a fill."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "SOL reference",
			hint: sol?.agreement === "agree" ? "Sources agree" : "Not dual-confirmed",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-40",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
						data: chart,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "t",
								hide: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								hide: true,
								domain: ["auto", "auto"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
								contentStyle: {
									background: "var(--color-surface)",
									border: "1px solid var(--color-line)",
									borderRadius: 12,
									color: "var(--color-fg)"
								},
								labelFormatter: () => "15m"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								dataKey: "c",
								stroke: "var(--color-accent)",
								fill: "var(--color-accent)",
								fillOpacity: .16,
								strokeWidth: 2
							})
						]
					})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-subtle",
						children: [
							"Pool long ",
							money(sol?.longLiquidityUsd),
							" · short ",
							money(sol?.shortLiquidityUsd)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: primaryBtn,
						onClick: onTrade,
						children: "Open ticket"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: dangerBtn,
						onClick: onKill,
						children: "Kill switch"
					})
				]
			})]
		})
	] });
}
function Trade(props) {
	const preview = (0, import_react.useMemo)(() => {
		const mark = props.market?.price ?? 0;
		const size = props.collateral * props.leverage;
		const entry = mark > 0 ? planningPrice(mark, props.side, props.slippageBps) : 0;
		const liq = entry > 0 ? liquidationPrice(entry, props.leverage, props.side) : 0;
		const distance = entry > 0 ? liquidationDistance(entry, liq, props.side) : 0;
		const fee = openFeeUsd(size);
		const observed = props.market?.observedAt ? Date.now() - Date.parse(props.market.observedAt) : 6e4;
		const referenceAge = props.market?.referencePrice == null ? null : props.market.agreement === "down" ? 3e6 : 0;
		const request = {
			asset: props.asset,
			side: props.side,
			leverage: props.leverage,
			collateralUsd: props.collateral,
			slippageBps: props.slippageBps,
			markPrice: mark,
			volume24h: props.market?.volume24h ?? 0,
			referencePrice: props.market?.referencePrice ?? null,
			markAgeMs: Number.isFinite(observed) ? observed : 6e4,
			referenceAgeMs: referenceAge,
			markOk: props.market?.price != null && props.desk.provider.jupiter === "up",
			authorizedRemainingUsd: props.desk.capital.availableUsd,
			openPositions: props.desk.positions.length,
			assetExposureUsd: props.desk.positions.filter((row) => row.asset === props.asset).reduce((sum, row) => sum + row.sizeUsd, 0),
			tradesToday: 0,
			mode: "manual"
		};
		const armed = props.phrase.trim() === "AUTHORIZE HIGH LEVERAGE" ? {
			...props.policy,
			highRiskConfirmedAt: props.policy.highRiskConfirmedAt ?? (/* @__PURE__ */ new Date(0)).toISOString(),
			advancedLeverageAuthorized: true
		} : props.policy;
		return {
			size,
			entry,
			liq,
			distance,
			fee,
			review: reviewEntry(armed, request, bookPositions(props.desk.positions))
		};
	}, [props]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Trade ticket",
			hint: "Unsigned until you sign elsewhere",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Risk runs before Jupiter is asked for a transaction. Mainnet simulation runs before the unsigned transaction is stored. A passing simulation is not a fill. Broadcast stays blocked until a signature is confirmed and the position book matches."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-3 grid grid-cols-3 gap-2",
					children: [
						"SOL",
						"ETH",
						"BTC"
					].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.asset === id ? primaryBtn : quietBtn,
						onClick: () => props.setAsset(id),
						children: id
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.side === "long" ? primaryBtn : quietBtn,
						onClick: () => props.setSide("long"),
						children: "Long"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.side === "short" ? dangerBtn : quietBtn,
						onClick: () => props.setSide("short"),
						children: "Short"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Collateral USD",
							value: props.collateral,
							onChange: props.setCollateral
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Leverage",
							value: props.leverage,
							onChange: props.setLeverage
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Slippage bps",
							value: props.slippageBps,
							onChange: props.setSlippageBps
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: "Phrase for leverage above 5x"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: fieldClass,
						value: props.phrase,
						placeholder: HIGH_RISK_PHRASE,
						onChange: (event) => props.setPhrase(event.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid grid-cols-2 gap-3 text-sm lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Planning price",
							value: price(preview.entry)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Size",
							value: money(preview.size)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Open fee est.",
							value: money(preview.fee)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Margin",
							value: money(props.collateral)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Liquidation est.",
							value: price(preview.liq)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Liq distance",
							value: preview.entry > 0 ? `${(preview.distance * 100).toFixed(2)}%` : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Jupiter open fee",
							value: props.market?.openFeePercent == null ? "—" : `${props.market.openFeePercent}%`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Risk",
							value: preview.review.ok ? "Passes preview" : "Blocked"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs text-subtle",
					children: "Planning price applies your slippage cap to the Jupiter mark. It is not the executable quote."
				}),
				preview.review.reasons.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-col gap-1 text-sm text-warn",
					children: preview.review.reasons.map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: reason }, reason))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-up",
					children: "Preview checks passed. The server still re-checks before building a transaction."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: primaryBtn,
						disabled: props.pending || !preview.review.ok,
						onClick: props.onQuote,
						children: "Build unsigned tx"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: quietBtn,
						disabled: props.pending,
						onClick: props.onClose,
						children: "Build close-all"
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Positions, {
			desk: props.desk,
			pending: props.pending,
			onClose: props.onCloseOne,
			onProtect: props.onProtect
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Executions, { desk: props.desk })
	] });
}
function Metric({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-subtle",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "font-mono text-fg",
		children: value
	})] });
}
function Positions({ desk, pending, onClose, onProtect }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		title: "Jupiter positions",
		hint: desk.capital.source,
		children: desk.positions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No open Jupiter position for the watch address. Nothing here is a paper fill."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-3",
			children: desk.positions.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-line bg-bg/50 p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [
							row.side,
							" ",
							row.asset,
							" · ",
							row.leverage,
							"x"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							"Size ",
							money(row.sizeUsd),
							" · margin ",
							money(row.collateralUsd),
							" · uPnL ",
							money(row.unrealizedUsd)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-subtle",
						children: [
							"Liq ",
							price(row.liquidationPrice),
							" · distance ",
							row.distancePct == null ? "—" : `${row.distancePct.toFixed(2)}%`,
							" · ",
							row.tpsl
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 grid grid-cols-3 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: quietBtn,
								disabled: pending,
								onClick: () => onProtect(row.id, "sl"),
								children: "Stop tx"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: quietBtn,
								disabled: pending,
								onClick: () => onProtect(row.id, "tp"),
								children: "Target tx"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: dangerBtn,
								disabled: pending,
								onClick: () => onClose(row.id),
								children: "Close tx"
							})
						]
					})
				]
			}, row.id))
		})
	});
}
function Executions({ desk }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		title: "Transaction chain",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
			className: "flex flex-col gap-2 text-sm text-muted",
			children: [desk.executions.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-lg border border-line bg-bg/50 px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium text-fg",
						children: [
							row.status,
							" · ",
							row.kind
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: row.detail }),
					row.txPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-mono text-xs text-subtle",
						children: row.txPreview
					}) : null,
					row.signature ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 font-mono text-xs",
						children: [
							"sig ",
							row.signature.slice(0, 12),
							"…"
						]
					}) : null
				]
			}, row.id)), desk.executions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Nothing has been built. An empty list is not a successful trade." }) : null]
		})
	});
}
function Auto(props) {
	const set = (patch) => props.setPolicy({
		...props.policy,
		...patch
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Autopilot",
			hint: props.desk.policy.engine,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: props.desk.authorization
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Arming approves signal intents only. The worker cannot sign, broadcast, or raise these limits."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: primaryBtn,
							disabled: props.pending,
							onClick: props.onStart,
							children: "Resume"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: quietBtn,
							disabled: props.pending,
							onClick: props.onStop,
							children: "Pause"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: dangerBtn,
							disabled: props.pending,
							onClick: props.onEmergency,
							children: "Emergency stop"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: quietBtn,
							disabled: props.pending,
							onClick: props.onClear,
							children: "Clear emergency"
						})
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Capital and risk limits",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Maximum capital",
							value: props.policy.maxTradingCapitalUsd,
							onChange: (value) => set({ maxTradingCapitalUsd: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Max position collateral",
							value: props.policy.maxCollateralPerPositionUsd,
							onChange: (value) => set({ maxCollateralPerPositionUsd: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Max leverage",
							value: props.policy.leverageLimit,
							onChange: (value) => set({ leverageLimit: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Daily loss limit",
							value: props.policy.dailyLossLimitUsd,
							onChange: (value) => set({ dailyLossLimitUsd: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Weekly loss limit",
							value: props.policy.weeklyLossLimitUsd,
							onChange: (value) => set({ weeklyLossLimitUsd: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Max drawdown %",
							value: props.policy.maxDrawdownPct,
							onChange: (value) => set({ maxDrawdownPct: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Max concurrent positions",
							value: props.policy.maxOpenPositions,
							onChange: (value) => set({ maxOpenPositions: value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Max total collateral",
							value: props.policy.collateralLimitUsd,
							onChange: (value) => set({ collateralLimitUsd: value })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						"SOL",
						"ETH",
						"BTC"
					].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: props.policy.markets[id] ? primaryBtn : quietBtn,
						onClick: () => set({ markets: {
							...props.policy.markets,
							[id]: !props.policy.markets[id]
						} }),
						children: [
							id,
							" ",
							props.policy.markets[id] ? "on" : "off"
						]
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.policy.reopen === "off" ? primaryBtn : quietBtn,
						onClick: () => set({ reopen: "off" }),
						children: "No reopen"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.policy.reopen === "conditional" ? primaryBtn : quietBtn,
						onClick: () => set({ reopen: "conditional" }),
						children: "Fresh signal required"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `${primaryBtn} mt-3 w-full`,
					disabled: props.pending,
					onClick: props.onSave,
					children: "Save limits"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Strategies",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-2",
				children: STRATEGY_CATALOG.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex items-center justify-between rounded-lg border border-line bg-bg/40 px-3 py-3 text-left",
					onClick: () => props.onToggle(row.id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `block text-sm font-medium ${row.id === "ai" ? "text-ai" : "text-fg"}`,
						children: row.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-subtle",
						children: row.summary
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: props.policy.strategies[row.id] ? "text-accent" : "text-subtle",
						children: props.policy.strategies[row.id] ? "On" : "Off"
					})]
				}, row.id))
			})
		})
	] });
}
function Signals({ desk }) {
	const rows = desk.signals.filter((row) => row.actionable || row.side !== "flat");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		title: "Signals",
		hint: "Deterministic reads",
		children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No actionable signal on the last tick. Flat reads are hidden."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-3",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-lg border border-line bg-bg/40 p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium",
							children: [
								row.asset,
								" · ",
								row.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: row.side === "long" ? "text-up" : row.side === "short" ? "text-down" : "text-muted",
							children: row.side
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: row.decision
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-ai",
							style: { width: `${Math.round(row.confidence * 100)}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted",
						children: [
							row.regime,
							" · confidence ",
							Math.round(row.confidence * 100),
							"% · ",
							row.version
						]
					})
				]
			}, `${row.asset}-${row.strategy}`))
		})
	});
}
function Stats({ desk, pending, onStudy }) {
	const chart = (desk.series.SOL ?? []).map((point) => ({
		t: point.t,
		c: point.c
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Realized",
				value: money(desk.capital.realizedUsd),
				detail: "Reconciled only.",
				className: tone(desk.capital.realizedUsd)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Unrealized",
				value: money(desk.capital.unrealizedUsd),
				detail: "Jupiter book or blank.",
				className: tone(desk.capital.unrealizedUsd)
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "SOL mark series",
			hint: "Reference candles",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-48",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
						data: chart,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "t",
								hide: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								hide: true,
								domain: ["auto", "auto"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
								background: "var(--color-surface)",
								border: "1px solid var(--color-line)",
								borderRadius: 12,
								color: "var(--color-fg)"
							} }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								dataKey: "c",
								stroke: "var(--color-ai)",
								fill: "var(--color-ai)",
								fillOpacity: .14,
								strokeWidth: 2
							})
						]
					})
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Historical study",
			hint: "Not account P&L",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Walks stored candles. This is not a fill and not a forecast."
				}),
				desk.study ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-3 text-sm",
					children: [
						desk.study.strategy,
						" on ",
						desk.study.asset,
						": ",
						desk.study.trades,
						" trades, ",
						money(desk.study.pnl),
						", max drawdown",
						" ",
						desk.study.maxDrawdownPct.toFixed(2),
						"%. Source ",
						desk.study.source,
						"."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "No study has been run in this session."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: quietBtn,
					disabled: pending,
					onClick: onStudy,
					children: "Run SOL trend study"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Recent events",
			children: [desk.events.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No audit events yet."
			}) : null, desk.events.slice(0, 8).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 text-sm text-muted",
				children: row.message
			}, row.id))]
		})
	] });
}
function WalletTab(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Watch wallet",
			hint: "Public address only",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-sm text-muted",
					children: props.desk.custody.model
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: props.desk.custody.disclosure
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 break-all font-mono text-xs text-subtle",
					children: props.desk.wallet.address ?? "No address saved"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${fieldClass} mb-3`,
					placeholder: "Public address only",
					value: props.walletInput,
					onChange: (event) => props.setWalletInput(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: primaryBtn,
						disabled: props.pending,
						onClick: props.onWallet,
						children: "Save address"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: quietBtn,
						disabled: props.pending,
						onClick: props.onClearWallet,
						children: "Clear"
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Confirm a signature",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Paste a mainnet signature after you sign in your own wallet. EXECUTED is set only when the chain succeeds and Jupiter's position book matches. This desk never asks for a seed phrase."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${fieldClass} mb-2`,
					placeholder: "Order id",
					value: props.orderId,
					onChange: (event) => props.setOrderId(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${fieldClass} mb-3`,
					placeholder: "Transaction signature",
					value: props.signature,
					onChange: (event) => props.setSignature(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: primaryBtn,
					disabled: props.pending,
					onClick: props.onConfirm,
					children: "Verify on mainnet"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Executions, { desk: props.desk })
	] });
}
function Setup(props) {
	const [plan, setPlan] = (0, import_react.useState)(props.desk.billing.planName);
	const [monthly, setMonthly] = (0, import_react.useState)(props.desk.billing.monthlyUsd);
	const [bps, setBps] = (0, import_react.useState)(props.desk.billing.tradingFeeBps);
	const [treasury, setTreasury] = (0, import_react.useState)(props.desk.billing.treasury ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Security posture",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "flex flex-col gap-2 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Authentication is off. This is a single-operator desk, not a multi-tenant production login." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"Live broadcast is ",
						props.desk.liveExecution,
						". Delegated signing is ",
						props.desk.custody.delegatedSigner,
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Seed phrases are refused. No private key is stored in the browser." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Public real-money trading stays disabled until auth, a signer, and reconciliation are all real." })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-xs text-subtle",
				children: [
					"Jupiter ",
					props.desk.provider.jupiter,
					" · candles ",
					props.desk.provider.candles,
					" · RPC ",
					props.desk.provider.rpc,
					". ",
					props.desk.provider.detail
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Providers",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: props.desk.providers.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-line bg-bg/40 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: row.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-subtle",
							children: row.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs",
							children: [
								row.status,
								" · ",
								row.detail
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-accent",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: row.docsUrl,
								children: row.docsUrl.replace("https://", "")
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: quietBtn,
								onClick: () => props.onProvider(row.id, !row.enabled),
								children: row.enabled ? "Disable" : "Enable"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: quietBtn,
								onClick: () => props.onTest(row.id),
								children: "Test"
							})]
						})
					]
				}, row.id))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Platform billing",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: props.desk.billing.note
				}),
				props.desk.billing.blocker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-warn",
					children: props.desk.billing.blocker
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Plan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: plan,
								onChange: (event) => setPlan(event.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Monthly platform fee USD",
							value: monthly,
							onChange: setMonthly
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Platform trading fee bps",
							value: bps,
							onChange: setBps
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Treasury public address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${fieldClass} font-mono`,
								value: treasury,
								onChange: (event) => setTreasury(event.target.value)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: quietBtn,
						disabled: props.pending,
						onClick: () => props.onFees({
							planName: plan,
							monthlyUsd: monthly,
							tradingFeeBps: bps,
							treasury: treasury || null
						}),
						children: "Save fees"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: primaryBtn,
						disabled: props.pending,
						onClick: props.onQuote,
						children: "Quote SOL"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${fieldClass} mt-3`,
					placeholder: "Payment reference",
					value: props.feeRef,
					onChange: (event) => props.setFeeRef(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${fieldClass} mt-2`,
					placeholder: "Payment signature",
					value: props.feeSig,
					onChange: (event) => props.setFeeSig(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `${quietBtn} mt-2 w-full`,
					disabled: props.pending,
					onClick: props.onVerify,
					children: "Verify payment"
				})
			]
		})
	] });
}
var SplitComponent = DeskApp;
export { SplitComponent as component };
