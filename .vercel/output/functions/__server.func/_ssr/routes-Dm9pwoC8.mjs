import { o as __toESM } from "../_runtime.mjs";
import { d as require_jsx_runtime, f as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Radio, c as Activity, i as Settings, o as House, r as SlidersHorizontal, s as ArrowLeftRight, t as Wallet } from "../_libs/lucide-react.mjs";
import { a as object, i as number, n as boolean, o as string, t as _enum } from "../_libs/zod.mjs";
import { a as ResponsiveContainer, i as Area, n as YAxis, o as Tooltip, r as XAxis, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { r as HIGH_RISK_PHRASE, s as STRATEGY_CATALOG } from "./types-qup471Sq.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Dm9pwoC8.js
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
var flattenBook = createServerFn({ method: "POST" }).handler(createSsrRpc("7afdb459b65b69204317bdcfe49a97518c77fe599690da6ac80f709a9f4f4625"));
var saveWallet = createServerFn({ method: "POST" }).validator((input) => object({ address: string().max(120).nullable() }).parse(input)).handler(createSsrRpc("be7e49e2424345bb444f3a69f16168e08bc15326b70b27aa3aa727b99b00a238"));
var requestProposal = createServerFn({ method: "POST" }).validator((input) => trade.parse(input)).handler(createSsrRpc("f6aa87f07c4ea06de0c5f1b964a39e98edd9489d9a65e5f159fad689082485c2"));
var fillPaper = createServerFn({ method: "POST" }).validator((input) => trade.parse(input)).handler(createSsrRpc("c1b8d0cd799507a63123a58a543e834f60bca83306179bf610a4482c27271c86"));
var runBacktest = createServerFn({ method: "POST" }).validator((input) => object({
	asset,
	strategy
}).parse(input)).handler(createSsrRpc("1bf3c650d9bd501dd21892bb30e6aa89015c221d56b11194a9384ef564ced4f4"));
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
		id: "signals",
		label: "Signal",
		icon: Radio
	},
	{
		id: "stats",
		label: "Stats",
		icon: SlidersHorizontal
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
	return `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})}`;
}
function price(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	const digits = n >= 1e3 ? 1 : n >= 1 ? 2 : 4;
	return n.toLocaleString("en-US", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});
}
function signed(n, digits = 2) {
	if (n == null || !Number.isFinite(n)) return "—";
	return `${n > 0 ? "+" : ""}${n.toFixed(digits)}%`;
}
function tone(n) {
	if (n == null || !Number.isFinite(n) || n === 0) return "text-fg";
	return n > 0 ? "text-up" : "text-down";
}
function clock(iso) {
	if (!iso) return "—";
	const t = Date.parse(iso);
	if (!Number.isFinite(t)) return "—";
	return new Date(t).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	});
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
	const [draft, setDraft] = (0, import_react.useState)(null);
	async function refresh() {
		const next = await getDesk();
		setDesk(next);
		setError(null);
		setDraft((prev) => prev ? {
			...prev,
			engine: next.policy.engine,
			emergency: next.policy.emergency,
			haltReason: next.policy.haltReason,
			authorizationExpiresAt: next.policy.authorizationExpiresAt,
			authorizationStartedAt: next.policy.authorizationStartedAt,
			highRiskConfirmedAt: next.policy.highRiskConfirmedAt
		} : next.policy);
		return next;
	}
	(0, import_react.useEffect)(() => {
		let stop = false;
		const pull = () => {
			getDesk().then((next) => {
				if (stop) return;
				setDesk(next);
				setError(null);
				setDraft((prev) => prev ? {
					...prev,
					engine: next.policy.engine,
					emergency: next.policy.emergency,
					haltReason: next.policy.haltReason,
					authorizationExpiresAt: next.policy.authorizationExpiresAt,
					highRiskConfirmedAt: next.policy.highRiskConfirmedAt
				} : next.policy);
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
	}, []);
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
	const market = desk?.markets.find((row) => row.asset === asset) ?? desk?.markets[0];
	const title = tab === "home" ? "Desk" : tab === "trade" ? "Trade ticket" : tab === "auto" ? "Autopilot" : tab === "signals" ? "Signals" : tab === "stats" ? "Analytics" : tab === "wallet" ? "Wallet" : "Limits";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-subtle",
						children: "JLP perpetuals · paper book"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-lg font-semibold tracking-tight",
						children: "Jupiter Gods"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-surface-2 px-3 py-1 text-xs text-warn",
							children: "Paper"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-surface-2 px-3 py-1 text-xs text-down",
							children: "Live blocked"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 pb-3",
					children: (desk?.markets ?? []).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setAsset(row.asset);
							setTab("trade");
						},
						className: "min-w-28 rounded-lg border border-line bg-surface px-3 py-2 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-subtle",
								children: row.asset
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-mono text-sm tabular-nums",
								children: price(row.price)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `block font-mono text-xs tabular-nums ${tone(row.change24h)}`,
								children: signed(row.change24h)
							})
						]
					}, row.asset))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pt-4 pb-28",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-semibold tracking-tight",
							children: title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: quietBtn,
							disabled: pending,
							onClick: () => void refresh().catch((err) => setError(err instanceof Error ? err.message : "Refresh failed")),
							children: "Refresh"
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-line bg-surface px-3 py-3 text-sm text-down",
						children: error
					}) : null,
					!desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: "Connecting",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Reading Jupiter marks and the paper book."
						})
					}) : tab === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, { desk }) : tab === "trade" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trade, {
						desk,
						asset,
						side,
						collateral,
						leverage,
						phrase,
						pending,
						onAsset: setAsset,
						onSide: setSide,
						onCollateral: setCollateral,
						onLeverage: setLeverage,
						onPhrase: setPhrase,
						onProposal: () => void run(() => requestProposal({ data: {
							asset,
							side,
							collateralUsd: collateral,
							leverage,
							highRiskPhrase: phrase
						} })),
						onPaper: () => void run(() => fillPaper({ data: {
							asset,
							side,
							collateralUsd: collateral,
							leverage,
							highRiskPhrase: phrase
						} }))
					}) : tab === "auto" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Auto, {
						desk,
						draft,
						setDraft,
						pending,
						run
					}) : tab === "signals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Signals, { desk }) : tab === "stats" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, {
						desk,
						asset,
						pending,
						onRun: (strategy) => void run(() => runBacktest({ data: {
							asset,
							strategy
						} }))
					}) : tab === "wallet" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletView, {
						desk,
						value: walletInput || desk.wallet.address || "",
						pending,
						onChange: setWalletInput,
						onSave: (address) => void run(() => saveWallet({ data: { address } }))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Setup, {
						desk,
						draft,
						setDraft,
						pending,
						run
					}),
					market ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-subtle",
						children: [
							market.asset,
							" mark ",
							market.observedAt ? clock(market.observedAt) : "unavailable",
							" · ",
							market.agreement,
							" ·",
							" ",
							market.referenceSource ?? "no reference",
							" · max ",
							market.maxLeverage,
							"x"
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "nav-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface",
				"aria-label": "Sections",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto flex max-w-3xl",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const on = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-current": on ? "page" : void 0,
							onClick: () => setTab(item.id),
							className: `flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${on ? "text-accent" : "text-subtle"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-5",
								"aria-hidden": "true"
							}), item.label]
						}, item.id);
					})
				})
			})
		]
	});
}
function Home({ desk }) {
	const a = desk.account;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3 md:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Equity",
					value: money(a.equityUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Free cash",
					value: money(a.cashUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Unrealized",
					value: money(a.unrealizedUsd),
					className: tone(a.unrealizedUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Realized",
					value: money(a.realizedUsd),
					className: tone(a.realizedUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Locked",
					value: money(a.lockedUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Drawdown",
					value: signed(-Math.abs(a.drawdownPct)),
					className: a.drawdownPct > 0 ? "text-down" : "text-fg"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Collateral left",
					value: money(a.availableUsd)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
					label: "Engine",
					value: desk.policy.emergency ? "Emergency" : desk.policy.engine === "running" ? "Running" : "Stopped"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Authorization",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: desk.authorization
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: desk.blockReason
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Open paper positions",
			children: desk.positions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "None. The engine does not invent fills."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: desk.positions.map((position) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-lg border border-line bg-bg p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									position.asset,
									" ",
									position.side,
									" · ",
									position.leverage,
									"x"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `font-mono text-sm tabular-nums ${tone(position.unrealizedUsd)}`,
								children: money(position.unrealizedUsd)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 font-mono text-xs text-muted tabular-nums",
							children: [
								"Entry ",
								price(position.entryPrice),
								" · Mark ",
								price(position.markPrice),
								" · Liq ",
								price(position.liquidationPrice),
								" ·",
								" ",
								position.distancePct == null ? "—" : `${position.distancePct.toFixed(2)}% away`
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-subtle",
							children: [
								position.strategy,
								" · stop ",
								price(position.stopPrice),
								" · target ",
								price(position.targetPrice)
							]
						})
					]
				}, position.id))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Worker",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						desk.worker.running ? "In-process worker is armed." : "Worker starts with the first read.",
						" Last tick",
						" ",
						clock(desk.worker.lastTickAt),
						" · ",
						desk.worker.tickCount,
						" ticks."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: desk.worker.lastNote ?? "No note yet."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-subtle",
					children: [
						"Jupiter ",
						desk.provider.jupiter,
						" · Candles ",
						desk.provider.candles,
						". ",
						desk.provider.detail
					]
				})
			]
		}),
		desk.notifications.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Notices",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: desk.notifications.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: note.level === "danger" ? "text-down" : "text-fg",
						children: note.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [" — ", note.body]
					})]
				}, note.id))
			})
		}) : null
	] });
}
function Metric({ label, value, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line bg-surface p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-subtle",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-mono text-lg tabular-nums ${className ?? "text-fg"}`,
			children: value
		})]
	});
}
function Trade(props) {
	const size = props.collateral * props.leverage;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Market and side",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: props.desk.markets.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => props.onAsset(row.asset),
					className: `h-11 rounded-md border text-sm ${props.asset === row.asset ? "border-accent text-accent" : "border-line text-fg"}`,
					children: row.asset
				}, row.asset))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 grid grid-cols-2 gap-2",
				children: ["long", "short"].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => props.onSide(item),
					className: `h-11 rounded-md border text-sm ${props.side === item ? "border-accent text-accent" : "border-line"}`,
					children: item === "long" ? "Long" : "Short"
				}, item))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Size",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "block text-xs text-subtle",
					htmlFor: "collateral",
					children: "Collateral, USD"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "collateral",
					inputMode: "decimal",
					className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono",
					value: props.collateral,
					onChange: (event) => props.onCollateral(Number(event.target.value))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 block text-xs text-subtle",
					htmlFor: "leverage",
					children: [
						"Leverage ",
						props.leverage.toFixed(1),
						"x · notional ",
						money(size)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "leverage",
					type: "range",
					min: 1.1,
					max: 250,
					step: .1,
					value: props.leverage,
					onChange: (event) => props.onLeverage(Number(event.target.value)),
					className: "mt-2 w-full"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: "JLP docs list 1.1x–250x on SOL, ETH, and wBTC. Autopilot will not use this slider. Above 5x needs the phrase in Setup."
				}),
				props.leverage > 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mt-3 h-11 w-full rounded-md border border-line bg-bg px-3 text-sm",
					placeholder: HIGH_RISK_PHRASE,
					value: props.phrase,
					onChange: (event) => props.onPhrase(event.target.value),
					autoComplete: "off"
				}) : null
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 gap-2 sm:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: quietBtn,
				disabled: props.pending,
				onClick: props.onProposal,
				children: "Request unsigned quote"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: primaryBtn,
				disabled: props.pending,
				onClick: props.onPaper,
				children: "Paper fill at mark"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Latest Jupiter proposal",
			children: props.desk.proposals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "None yet. A proposal is not a fill and is never broadcast from this desk."
			}) : props.desk.proposals.map((proposal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mb-3 last:mb-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: proposal.status
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: proposal.detail
					}),
					proposal.txPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 break-all font-mono text-xs text-subtle",
						children: proposal.txPreview
					}) : null
				]
			}, proposal.id))
		})
	] });
}
function Auto({ desk, draft, setDraft, pending, run }) {
	const policy = draft ?? desk.policy;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Engine",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: desk.authorization
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: primaryBtn,
							disabled: pending || policy.emergency,
							onClick: () => run(() => startAutopilot()),
							children: "Start paper"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: quietBtn,
							disabled: pending,
							onClick: () => run(() => stopAutopilot()),
							children: "Stop entries"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: dangerBtn,
							disabled: pending,
							onClick: () => run(() => tripEmergency()),
							children: "Emergency"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: quietBtn,
							disabled: pending || !policy.emergency,
							onClick: () => run(() => liftEmergency()),
							children: "Clear emergency"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `${quietBtn} mt-2 w-full`,
					disabled: pending || desk.positions.length === 0,
					onClick: () => run(() => flattenBook()),
					children: "Flatten paper book"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs text-muted",
					children: "Stops and liquidation exits still run while entries are stopped. Emergency blocks new risk and refuses automatic reopening. Nothing here signs a Solana transaction."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Strategies",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-2",
				children: STRATEGY_CATALOG.map((strategy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-pressed": policy.strategies[strategy.id],
					onClick: () => setDraft({
						...policy,
						strategies: {
							...policy.strategies,
							[strategy.id]: !policy.strategies[strategy.id]
						}
					}),
					className: "flex min-h-11 items-center justify-between gap-3 rounded-lg border border-line bg-bg px-3 py-2 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm",
						children: strategy.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-subtle",
						children: strategy.summary
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: policy.strategies[strategy.id] ? "text-accent" : "text-subtle",
						children: policy.strategies[strategy.id] ? "On" : "Off"
					})]
				}, strategy.id))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Authorized markets",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					"SOL",
					"ETH",
					"BTC"
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": policy.markets[item],
					onClick: () => setDraft({
						...policy,
						markets: {
							...policy.markets,
							[item]: !policy.markets[item]
						}
					}),
					className: `h-11 rounded-md border text-sm ${policy.markets[item] ? "border-accent text-accent" : "border-line text-subtle"}`,
					children: item
				}, item))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Reopen",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2",
				children: ["off", "conditional"].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setDraft({
						...policy,
						reopen: item
					}),
					className: `h-11 rounded-md border text-sm ${policy.reopen === item ? "border-accent text-accent" : "border-line"}`,
					children: item === "off" ? "Do not reopen" : "After targets"
				}, item))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: "A stop, liquidation, or emergency never reopens inside the same authorization."
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: primaryBtn,
			disabled: pending,
			onClick: () => run(() => updatePolicy({ data: {
				strategies: policy.strategies,
				markets: policy.markets,
				reopen: policy.reopen
			} })),
			children: "Save autopilot"
		})
	] });
}
function Signals({ desk }) {
	const rows = desk.signals.filter((row) => row.asset === "SOL" || desk.policy.markets[row.asset] || row.actionable);
	const shown = rows.length ? rows : desk.signals;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "Deterministic reads",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-3 text-xs text-muted",
			children: "The ensemble is code, not a chat command. External text cannot open a position. Version 1.0.0."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-2",
			children: shown.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-lg border border-line bg-bg p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								row.asset,
								" · ",
								row.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: row.strategy === "ai" ? "text-xs text-ai" : "text-xs text-subtle",
							children: [
								row.side,
								" · ",
								(row.confidence * 100).toFixed(0),
								"%"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: row.reason
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: row.decision
					})
				]
			}, `${row.asset}-${row.strategy}`))
		})]
	});
}
function Stats({ desk, asset, pending, onRun }) {
	const series = desk.series[asset] ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: `${asset} reference close`,
			children: series.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Waiting for 15m candles."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-44",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
						data: series,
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
								formatter: (value) => price(Number(value)),
								labelFormatter: () => asset,
								contentStyle: {
									background: "var(--color-surface)",
									border: "1px solid var(--color-line)",
									borderRadius: 12
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								dataKey: "c",
								stroke: "var(--color-accent)",
								fill: "var(--color-accent)",
								fillOpacity: .15,
								strokeWidth: 2
							})
						]
					})
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Paper equity",
			children: desk.equity.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Equity prints after the first ticks."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-36",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
						data: desk.equity,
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
								formatter: (value) => money(Number(value)),
								contentStyle: {
									background: "var(--color-surface)",
									border: "1px solid var(--color-line)",
									borderRadius: 12
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								dataKey: "e",
								stroke: "var(--color-up)",
								fill: "var(--color-up)",
								fillOpacity: .12,
								strokeWidth: 2
							})
						]
					})
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Closed paper trades",
			children: desk.performance.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No closed paper trades yet."
			}) : desk.performance.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex justify-between gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.strategy }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `font-mono tabular-nums ${tone(row.pnl)}`,
					children: [
						row.wins,
						"/",
						row.trades,
						" · ",
						money(row.pnl)
					]
				})]
			}, row.strategy))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Historical drill",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Walks stored 15m candles. This is not a promise about the next session."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: quietBtn,
					disabled: pending,
					onClick: () => onRun("trend"),
					children: ["Backtest trend on ", asset]
				}),
				desk.backtest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm",
					children: [
						desk.backtest.strategy,
						" ",
						desk.backtest.asset,
						": ",
						desk.backtest.wins,
						"/",
						desk.backtest.trades,
						" wins,",
						" ",
						money(desk.backtest.pnl),
						", max drawdown ",
						desk.backtest.maxDrawdownPct.toFixed(1),
						"%. Source ",
						desk.backtest.source,
						"."
					]
				}) : null
			]
		})
	] });
}
function WalletView({ desk, value, pending, onChange, onSave }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Watch address",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Public address only. This desk reads Jupiter positions for it. It cannot sign, and it will reject anything that looks like a seed phrase."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm",
					value,
					autoComplete: "off",
					spellCheck: false,
					onChange: (event) => onChange(event.target.value),
					placeholder: "Solana public address"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: primaryBtn,
						disabled: pending,
						onClick: () => onSave(value.trim() || null),
						children: "Save address"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: quietBtn,
						disabled: pending,
						onClick: () => onSave(null),
						children: "Clear"
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Jupiter positions",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: desk.jupiterPositions.detail
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-2",
				children: desk.jupiterPositions.rows.map((row, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-mono text-xs text-fg",
					children: [
						row.asset,
						" ",
						row.side,
						" · ",
						row.leverage,
						"x · size ",
						row.sizeUsd,
						" · pnl ",
						row.pnl
					]
				}, `${row.asset}-${index}`))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Automation signer",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: "Blocked"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: desk.blockReason
			})]
		})
	] });
}
function Setup({ desk, draft, setDraft, pending, run }) {
	const policy = draft ?? desk.policy;
	const [phrase, setPhrase] = (0, import_react.useState)("");
	function setNumber(key, value) {
		setDraft({
			...policy,
			[key]: value
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Risk limits",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Autopilot leverage cap",
							value: policy.leverageLimit,
							onChange: (n) => setNumber("leverageLimit", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Collateral limit",
							value: policy.collateralLimitUsd,
							onChange: (n) => setNumber("collateralLimitUsd", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Daily loss limit",
							value: policy.dailyLossLimitUsd,
							onChange: (n) => setNumber("dailyLossLimitUsd", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Weekly loss limit",
							value: policy.weeklyLossLimitUsd,
							onChange: (n) => setNumber("weeklyLossLimitUsd", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Max open positions",
							value: policy.maxOpenPositions,
							onChange: (n) => setNumber("maxOpenPositions", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Max market exposure",
							value: policy.maxMarketExposureUsd,
							onChange: (n) => setNumber("maxMarketExposureUsd", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Max drawdown %",
							value: policy.maxDrawdownPct,
							onChange: (n) => setNumber("maxDrawdownPct", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Max consecutive losses",
							value: policy.maxConsecutiveLosses,
							onChange: (n) => setNumber("maxConsecutiveLosses", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Max slippage bps",
							value: policy.maxSlippageBps,
							onChange: (n) => setNumber("maxSlippageBps", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Min 24h volume",
							value: policy.minLiquidityUsd,
							onChange: (n) => setNumber("minLiquidityUsd", n)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
							label: "Max trades per day",
							value: policy.maxDailyTrades,
							onChange: (n) => setNumber("maxDailyTrades", n)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-xs text-muted",
					children: [
						"Autopilot leverage saves between 1.1x and 10x. 250x stays on the manual ticket and still needs the phrase. Default book is ",
						money(policy.paperEquitySeed),
						" of paper cash."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mt-3 block text-xs text-subtle",
					htmlFor: "phrase",
					children: "High-risk phrase"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "phrase",
					className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 text-sm",
					value: phrase,
					placeholder: HIGH_RISK_PHRASE,
					onChange: (event) => setPhrase(event.target.value),
					autoComplete: "off"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-subtle",
					children: policy.highRiskConfirmedAt ? `Confirmed ${clock(policy.highRiskConfirmedAt)}.` : "Not confirmed."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: primaryBtn,
			disabled: pending,
			onClick: () => run(() => updatePolicy({ data: {
				leverageLimit: policy.leverageLimit,
				collateralLimitUsd: policy.collateralLimitUsd,
				dailyLossLimitUsd: policy.dailyLossLimitUsd,
				weeklyLossLimitUsd: policy.weeklyLossLimitUsd,
				maxOpenPositions: policy.maxOpenPositions,
				maxMarketExposureUsd: policy.maxMarketExposureUsd,
				maxDrawdownPct: policy.maxDrawdownPct,
				maxConsecutiveLosses: policy.maxConsecutiveLosses,
				maxSlippageBps: policy.maxSlippageBps,
				minLiquidityUsd: policy.minLiquidityUsd,
				maxDailyTrades: policy.maxDailyTrades,
				advancedLeverageAuthorized: policy.leverageLimit > 3,
				highRiskPhrase: phrase || void 0
			} })),
			children: "Save limits"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "What this build will not do",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "It will not ask for a seed phrase, store a private key, broadcast a transaction, or describe paper results as live profit. Funding, custody, and Cloud Run hosting are outside this deployment."
			})
		})
	] });
}
function NumberField({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-xs text-subtle",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			inputMode: "decimal",
			className: "mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm text-fg",
			value: Number.isFinite(value) ? value : 0,
			onChange: (event) => onChange(Number(event.target.value))
		})]
	});
}
var SplitComponent = DeskApp;
export { SplitComponent as component };
