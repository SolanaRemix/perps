import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as object, i as number, n as boolean, o as string, t as _enum } from "../_libs/zod.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-CjemD1tj.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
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
var getDesk_createServerFn_handler = createServerRpc({
	id: "26ac398b0e143d0d08c62035a8a2bc3671012b7fe242f1cb5e92ecd448c433a8",
	name: "getDesk",
	filename: "src/lib/gods/api.ts"
}, (opts) => getDesk.__executeServer(opts));
var getDesk = createServerFn({ method: "GET" }).handler(getDesk_createServerFn_handler, async () => {
	const { loadDesk } = await import("./desk.server-BNhGvgVc.mjs");
	return loadDesk();
});
var updatePolicy_createServerFn_handler = createServerRpc({
	id: "7644310eb99a5d91bed3ae2b4755d55a1ce0c9d2cdb105bf99f0c857fa8e9af8",
	name: "updatePolicy",
	filename: "src/lib/gods/api.ts"
}, (opts) => updatePolicy.__executeServer(opts));
var updatePolicy = createServerFn({ method: "POST" }).validator((input) => policyPatch.parse(input)).handler(updatePolicy_createServerFn_handler, async ({ data }) => {
	const { savePolicy } = await import("./desk.server-BNhGvgVc.mjs");
	return savePolicy(data);
});
var startAutopilot_createServerFn_handler = createServerRpc({
	id: "2de86ef72b4eaa5cdcb9222f2a9302a2fd59661f676d6a7f9f799a9148cdd8db",
	name: "startAutopilot",
	filename: "src/lib/gods/api.ts"
}, (opts) => startAutopilot.__executeServer(opts));
var startAutopilot = createServerFn({ method: "POST" }).handler(startAutopilot_createServerFn_handler, async () => {
	const { startEngine } = await import("./desk.server-BNhGvgVc.mjs");
	return startEngine();
});
var stopAutopilot_createServerFn_handler = createServerRpc({
	id: "233eb96240e8d41ac8865cf857224dee1f0076f219dab9247bca038ca58a75f3",
	name: "stopAutopilot",
	filename: "src/lib/gods/api.ts"
}, (opts) => stopAutopilot.__executeServer(opts));
var stopAutopilot = createServerFn({ method: "POST" }).handler(stopAutopilot_createServerFn_handler, async () => {
	const { stopEngine } = await import("./desk.server-BNhGvgVc.mjs");
	return stopEngine();
});
var tripEmergency_createServerFn_handler = createServerRpc({
	id: "88c6db0646ba2e383d3a7c7e12f6dd67b35a8a6962dbc5bae2c040232b729450",
	name: "tripEmergency",
	filename: "src/lib/gods/api.ts"
}, (opts) => tripEmergency.__executeServer(opts));
var tripEmergency = createServerFn({ method: "POST" }).handler(tripEmergency_createServerFn_handler, async () => {
	const { emergencyStop } = await import("./desk.server-BNhGvgVc.mjs");
	return emergencyStop();
});
var liftEmergency_createServerFn_handler = createServerRpc({
	id: "23d4e672669d4417d4d0671de09896034856ff348a779b2620e762cf85763c0c",
	name: "liftEmergency",
	filename: "src/lib/gods/api.ts"
}, (opts) => liftEmergency.__executeServer(opts));
var liftEmergency = createServerFn({ method: "POST" }).handler(liftEmergency_createServerFn_handler, async () => {
	const { clearEmergency } = await import("./desk.server-BNhGvgVc.mjs");
	return clearEmergency();
});
var flattenBook_createServerFn_handler = createServerRpc({
	id: "7afdb459b65b69204317bdcfe49a97518c77fe599690da6ac80f709a9f4f4625",
	name: "flattenBook",
	filename: "src/lib/gods/api.ts"
}, (opts) => flattenBook.__executeServer(opts));
var flattenBook = createServerFn({ method: "POST" }).handler(flattenBook_createServerFn_handler, async () => {
	const { flattenPaper } = await import("./desk.server-BNhGvgVc.mjs");
	return flattenPaper();
});
var saveWallet_createServerFn_handler = createServerRpc({
	id: "be7e49e2424345bb444f3a69f16168e08bc15326b70b27aa3aa727b99b00a238",
	name: "saveWallet",
	filename: "src/lib/gods/api.ts"
}, (opts) => saveWallet.__executeServer(opts));
var saveWallet = createServerFn({ method: "POST" }).validator((input) => object({ address: string().max(120).nullable() }).parse(input)).handler(saveWallet_createServerFn_handler, async ({ data }) => {
	const { setWatchWallet } = await import("./desk.server-BNhGvgVc.mjs");
	return setWatchWallet(data.address);
});
var requestProposal_createServerFn_handler = createServerRpc({
	id: "f6aa87f07c4ea06de0c5f1b964a39e98edd9489d9a65e5f159fad689082485c2",
	name: "requestProposal",
	filename: "src/lib/gods/api.ts"
}, (opts) => requestProposal.__executeServer(opts));
var requestProposal = createServerFn({ method: "POST" }).validator((input) => trade.parse(input)).handler(requestProposal_createServerFn_handler, async ({ data }) => {
	const { proposeTrade } = await import("./desk.server-BNhGvgVc.mjs");
	return proposeTrade(data);
});
var fillPaper_createServerFn_handler = createServerRpc({
	id: "c1b8d0cd799507a63123a58a543e834f60bca83306179bf610a4482c27271c86",
	name: "fillPaper",
	filename: "src/lib/gods/api.ts"
}, (opts) => fillPaper.__executeServer(opts));
var fillPaper = createServerFn({ method: "POST" }).validator((input) => trade.parse(input)).handler(fillPaper_createServerFn_handler, async ({ data }) => {
	const { paperFill } = await import("./desk.server-BNhGvgVc.mjs");
	return paperFill(data);
});
var runBacktest_createServerFn_handler = createServerRpc({
	id: "1bf3c650d9bd501dd21892bb30e6aa89015c221d56b11194a9384ef564ced4f4",
	name: "runBacktest",
	filename: "src/lib/gods/api.ts"
}, (opts) => runBacktest.__executeServer(opts));
var runBacktest = createServerFn({ method: "POST" }).validator((input) => object({
	asset,
	strategy
}).parse(input)).handler(runBacktest_createServerFn_handler, async ({ data }) => {
	const { runStoredBacktest } = await import("./desk.server-BNhGvgVc.mjs");
	return runStoredBacktest(data.asset, data.strategy);
});
export { fillPaper_createServerFn_handler, flattenBook_createServerFn_handler, getDesk_createServerFn_handler, liftEmergency_createServerFn_handler, requestProposal_createServerFn_handler, runBacktest_createServerFn_handler, saveWallet_createServerFn_handler, startAutopilot_createServerFn_handler, stopAutopilot_createServerFn_handler, tripEmergency_createServerFn_handler, updatePolicy_createServerFn_handler };
