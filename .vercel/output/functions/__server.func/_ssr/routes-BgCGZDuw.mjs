import { o as __toESM } from "../_runtime.mjs";
import { d as require_jsx_runtime, f as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as House, i as Settings, o as ArrowLeftRight, r as Shield, s as Activity, t as Wallet } from "../_libs/lucide-react.mjs";
import { a as object, i as number, n as boolean, o as string, t as _enum } from "../_libs/zod.mjs";
import { a as ResponsiveContainer, i as Area, n as YAxis, o as Tooltip, r as XAxis, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { r as HIGH_RISK_PHRASE, s as STRATEGY_CATALOG } from "./types-OusOOyVk.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BgCGZDuw.js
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
		label: "Desk",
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
		id: "capital",
		label: "Capital",
		icon: Shield
	},
	{
		id: "system",
		label: "System",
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
var quietBtn = "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface-2 px-4 text-sm font-medium text-fg disabled:opacity-40";
var dangerBtn = "inline-flex h-11 items-center justify-center rounded-md bg-down px-4 text-sm font-medium text-fg disabled:opacity-40";
function Panel({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-3 text-sm font-medium text-muted",
			children: title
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
			className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-fg",
			inputMode: "decimal",
			value: Number.isFinite(value) ? value : 0,
			onChange: (event) => onChange(Number(event.target.value))
		})]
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
		className: "min-h-dvh bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs text-subtle",
						children: "Solana mainnet · JLP"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-lg font-semibold tracking-tight",
						children: "Jupiter Gods"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-surface-2 px-3 py-1 text-xs text-accent",
							children: "Mainnet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-surface-2 px-3 py-1 text-xs text-warn",
							children: "Live blocked"
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4 pb-28",
				children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-down/40 bg-surface px-4 py-3 text-sm text-down",
					children: error
				}) : null, !desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Reading Jupiter mainnet. No simulated book."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-xl border border-warn/40 bg-surface px-4 py-3 text-sm text-warn",
						children: desk.blockReason
					}),
					tab === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, { desk }) : null,
					tab === "trade" && policy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trade, {
						desk,
						asset,
						side,
						collateral,
						leverage,
						phrase,
						market,
						pending,
						setAsset,
						setSide,
						setCollateral,
						setLeverage,
						setPhrase,
						onQuote: () => void run(() => requestProposal({ data: {
							asset,
							side,
							collateralUsd: collateral,
							leverage,
							highRiskPhrase: phrase
						} })),
						onClose: () => void run(() => closeAll())
					}) : null,
					tab === "auto" && policy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Auto, {
						desk,
						policy,
						pending,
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
						onSave: () => void run(() => updatePolicy({ data: {
							strategies: policy.strategies,
							reopen: policy.reopen
						} })),
						onReopen: (reopen) => setDraft({
							...policy,
							reopen
						})
					}) : null,
					tab === "capital" && policy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Capital, {
						desk,
						policy,
						pending,
						setPolicy: setDraft,
						onSave: () => void run(() => updatePolicy({ data: policy })),
						onClose: (id) => void run(() => closeOne({ data: { positionPubkey: id } })),
						onProtect: (id, requestType) => void run(() => protectPosition({ data: {
							positionPubkey: id,
							requestType,
							triggerPriceUsd: market?.price ? market.price * (requestType === "tp" ? 1.03 : .97) : 1
						} }))
					}) : null,
					tab === "system" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(System, {
						desk,
						pending,
						walletInput,
						setWalletInput,
						signature,
						setSignature,
						orderId,
						setOrderId,
						feeRef,
						setFeeRef,
						feeSig,
						setFeeSig,
						onWallet: () => void run(() => saveWallet({ data: { address: walletInput || null } })),
						onClearWallet: () => void run(() => saveWallet({ data: { address: null } })),
						onConfirm: () => void run(() => submitSignature({ data: {
							orderId,
							signature
						} })),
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
						} })),
						onStudy: () => void run(() => runBacktest({ data: {
							asset,
							strategy: "trend"
						} }))
					}) : null
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "nav-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto grid max-w-3xl grid-cols-5",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const on = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `flex h-14 flex-col items-center justify-center gap-1 text-xs ${on ? "text-accent" : "text-muted"}`,
							onClick: () => setTab(item.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 18 }), item.label]
						}, item.id);
					})
				})
			})
		]
	});
}
function Home({ desk }) {
	const sol = desk.markets.find((row) => row.asset === "SOL");
	const chart = (desk.series.SOL ?? []).map((point) => ({
		t: point.t,
		c: point.c
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Authorized capital",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-2xl",
						children: money(desk.capital.authorizedUsd)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: "Hard limit. Not a wallet balance."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Available",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-2xl",
						children: money(desk.capital.availableUsd)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-subtle",
						children: ["Allocated ", money(desk.capital.allocatedUsd)]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Unrealized",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `font-mono text-2xl ${tone(desk.capital.unrealizedUsd)}`,
						children: money(desk.capital.unrealizedUsd)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: "From Jupiter only"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Realized",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `font-mono text-2xl ${tone(desk.capital.realizedUsd)}`,
						children: money(desk.capital.realizedUsd)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: "Reconciled closes only"
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "SOL reference",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-end justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-3xl",
						children: price(sol?.price)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: tone(sol?.change24h),
						children: sol?.change24h == null ? "—" : `${sol.change24h.toFixed(2)}%`
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-36",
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
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-subtle",
					children: [
						sol?.agreement === "agree" ? "Mark agrees with the reference close." : "Waiting for two agreeing sources.",
						" ",
						"Pool long ",
						money(sol?.longLiquidityUsd),
						" · short ",
						money(sol?.shortLiquidityUsd)
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Markets",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: desk.markets.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: row.asset
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-subtle",
						children: row.tradeable ? "Tradeable on quote" : "Not tradeable right now"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono",
							children: price(row.price)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-subtle",
							children: row.agreement
						})]
					})]
				}, row.asset))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Latest execution",
			children: desk.executions[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: desk.executions[0].status
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: desk.executions[0].detail
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No execution record yet."
			})
		})
	] });
}
function Trade(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "Trade ticket",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "Builds an unsigned Jupiter transaction after the risk engine passes. It does not fill, broadcast, or invent a position."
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
				className: "grid gap-3",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "Phrase for leverage above 5x"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 text-fg",
							value: props.phrase,
							placeholder: HIGH_RISK_PHRASE,
							onChange: (event) => props.setPhrase(event.target.value)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "my-3 text-xs text-subtle",
				children: [
					"Mark ",
					price(props.market?.price),
					" · open fee ",
					props.market?.openFeePercent ?? "—",
					"% · max impact shown by the pool, not estimated here as a fill."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: primaryBtn,
					disabled: props.pending,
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
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		title: "Execution chain",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
			className: "flex flex-col gap-2 text-sm text-muted",
			children: [props.desk.executions.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-lg border border-line bg-bg px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium text-fg",
						children: row.status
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
			}, row.id)), props.desk.executions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Nothing has been built." }) : null]
		})
	})] });
}
function Auto(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Autopilot",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: props.desk.authorization
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "The worker keeps running after this tab closes. It can approve a risk intent and ask Jupiter for an unsigned transaction. It cannot sign."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: primaryBtn,
							disabled: props.pending,
							onClick: props.onStart,
							children: "Arm signals"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: quietBtn,
							disabled: props.pending,
							onClick: props.onStop,
							children: "Stop entries"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: dangerBtn,
							disabled: props.pending,
							onClick: props.onEmergency,
							children: "Emergency"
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
			title: "Strategies",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-col gap-2",
					children: STRATEGY_CATALOG.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex items-center justify-between rounded-lg border border-line bg-bg px-3 py-3 text-left",
						onClick: () => props.onToggle(row.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: row.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-subtle",
							children: row.summary
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: props.policy.strategies[row.id] ? "text-accent" : "text-subtle",
							children: props.policy.strategies[row.id] ? "On" : "Off"
						})]
					}, row.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.policy.reopen === "off" ? primaryBtn : quietBtn,
						onClick: () => props.onReopen("off"),
						children: "Reopen off"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: props.policy.reopen === "conditional" ? primaryBtn : quietBtn,
						onClick: () => props.onReopen("conditional"),
						children: "Conditional"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `${primaryBtn} mt-3 w-full`,
					disabled: props.pending,
					onClick: props.onSave,
					children: "Save autopilot"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Signals",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [props.desk.signals.filter((row) => row.actionable || row.side !== "flat").slice(0, 8).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium",
					children: [
						row.asset,
						" · ",
						row.name,
						" · ",
						row.side
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-subtle",
					children: row.decision
				})] }, `${row.asset}-${row.strategy}`)), props.desk.signals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Waiting for the first tick."
				}) : null]
			})
		})
	] });
}
function Capital(props) {
	const set = (patch) => props.setPolicy({
		...props.policy,
		...patch
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "Your hard limits",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "The model cannot raise these. Account balance is not treated as authorized capital. Admin fee changes do not touch this number."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Maximum trading capital",
						value: props.policy.maxTradingCapitalUsd,
						onChange: (value) => set({ maxTradingCapitalUsd: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Max collateral per position",
						value: props.policy.maxCollateralPerPositionUsd,
						onChange: (value) => set({ maxCollateralPerPositionUsd: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Max total collateral",
						value: props.policy.collateralLimitUsd,
						onChange: (value) => set({ collateralLimitUsd: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Autopilot leverage cap (max 10)",
						value: props.policy.leverageLimit,
						onChange: (value) => set({ leverageLimit: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Daily loss",
						value: props.policy.dailyLossLimitUsd,
						onChange: (value) => set({ dailyLossLimitUsd: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Weekly loss",
						value: props.policy.weeklyLossLimitUsd,
						onChange: (value) => set({ weeklyLossLimitUsd: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Max drawdown %",
						value: props.policy.maxDrawdownPct,
						onChange: (value) => set({ maxDrawdownPct: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Min liquidation distance %",
						value: props.policy.minLiquidationDistancePct,
						onChange: (value) => set({ minLiquidationDistancePct: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Max slippage bps",
						value: props.policy.maxSlippageBps,
						onChange: (value) => set({ maxSlippageBps: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Cooldown after close, minutes",
						value: props.policy.cooldownAfterCloseMinutes,
						onChange: (value) => set({ cooldownAfterCloseMinutes: value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Cooldown after loss, minutes",
						value: props.policy.cooldownAfterLossMinutes,
						onChange: (value) => set({ cooldownAfterLossMinutes: value })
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
						props.policy.markets[id] ? "approved" : "off"
					]
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `${primaryBtn} mt-3 w-full`,
				disabled: props.pending,
				onClick: props.onSave,
				children: "Save capital limits"
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "Live Jupiter positions",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-3 text-xs text-subtle",
			children: props.desk.capital.source
		}), props.desk.positions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No open Jupiter position for the watch address."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-3",
			children: props.desk.positions.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-line bg-bg p-3",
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
							" · collateral ",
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
								onClick: () => props.onProtect(row.id, "sl"),
								children: "Stop tx"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: quietBtn,
								onClick: () => props.onProtect(row.id, "tp"),
								children: "Target tx"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: dangerBtn,
								onClick: () => props.onClose(row.id),
								children: "Close tx"
							})
						]
					})
				]
			}, row.id))
		})]
	})] });
}
function System(props) {
	const [plan, setPlan] = (0, import_react.useState)(props.desk.billing.planName);
	const [monthly, setMonthly] = (0, import_react.useState)(props.desk.billing.monthlyUsd);
	const [bps, setBps] = (0, import_react.useState)(props.desk.billing.tradingFeeBps);
	const [treasury, setTreasury] = (0, import_react.useState)(props.desk.billing.treasury ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Wallet",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { size: 16 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: props.desk.custody.model })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: props.desk.custody.disclosure
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 font-mono text-xs text-subtle",
					children: props.desk.wallet.address ?? "No address saved"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mb-3 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm text-fg",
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
					children: "Paste the mainnet signature after you sign. EXECUTED is set only when the chain succeeds and Jupiter's position book matches."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mb-2 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm",
					placeholder: "Order id",
					value: props.orderId,
					onChange: (event) => props.setOrderId(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mb-3 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm",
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
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Providers",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: props.desk.providers.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-line bg-bg p-3",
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
			title: "SOL platform billing",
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
								className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 text-fg",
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
								className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-fg",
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
					className: "mt-3 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm",
					placeholder: "Payment reference",
					value: props.feeRef,
					onChange: (event) => props.setFeeRef(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mt-2 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm",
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
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-col gap-2 text-xs text-subtle",
					children: props.desk.billing.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						row.status,
						" · ",
						row.detail
					] }, row.id))
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Admin boundary",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Fee edits apply to the next quote only. They cannot withdraw trading capital or grant signing authority. Emergency stop is the system halt. Worker ",
					props.desk.worker.running ? "is alive" : "is down",
					" · last note ",
					props.desk.worker.lastNote ?? "—",
					"."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-subtle",
				children: [
					"Jupiter ",
					props.desk.provider.jupiter,
					" · candles ",
					props.desk.provider.candles,
					" · ",
					props.desk.provider.detail
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Historical study",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Walks stored candles. This is not a fill, not account P&L, and not a forecast."
				}),
				props.desk.study ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-3 text-sm",
					children: [
						props.desk.study.strategy,
						" on ",
						props.desk.study.asset,
						": ",
						props.desk.study.trades,
						" study trades, ",
						money(props.desk.study.pnl),
						". Source ",
						props.desk.study.source,
						"."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: quietBtn,
					disabled: props.pending,
					onClick: props.onStudy,
					children: "Run SOL trend study"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Events",
			children: props.desk.events.slice(0, 6).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 text-sm text-muted",
				children: row.message
			}, row.id))
		})
	] });
}
var SplitComponent = DeskApp;
export { SplitComponent as component };
