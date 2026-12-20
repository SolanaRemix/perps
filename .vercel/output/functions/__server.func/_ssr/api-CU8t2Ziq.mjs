import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as object, i as number, n as boolean, o as string, t as _enum } from "../_libs/zod.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-CU8t2Ziq.js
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
var getDesk_createServerFn_handler = createServerRpc({
	id: "26ac398b0e143d0d08c62035a8a2bc3671012b7fe242f1cb5e92ecd448c433a8",
	name: "getDesk",
	filename: "src/lib/gods/api.ts"
}, (opts) => getDesk.__executeServer(opts));
var getDesk = createServerFn({ method: "GET" }).handler(getDesk_createServerFn_handler, async () => {
	const { loadDesk } = await import("./desk.server-DjhuHAuP.mjs");
	return loadDesk();
});
var updatePolicy_createServerFn_handler = createServerRpc({
	id: "7644310eb99a5d91bed3ae2b4755d55a1ce0c9d2cdb105bf99f0c857fa8e9af8",
	name: "updatePolicy",
	filename: "src/lib/gods/api.ts"
}, (opts) => updatePolicy.__executeServer(opts));
var updatePolicy = createServerFn({ method: "POST" }).validator((input) => policyPatch.parse(input)).handler(updatePolicy_createServerFn_handler, async ({ data }) => {
	const { savePolicy } = await import("./desk.server-DjhuHAuP.mjs");
	return savePolicy(data);
});
var startAutopilot_createServerFn_handler = createServerRpc({
	id: "2de86ef72b4eaa5cdcb9222f2a9302a2fd59661f676d6a7f9f799a9148cdd8db",
	name: "startAutopilot",
	filename: "src/lib/gods/api.ts"
}, (opts) => startAutopilot.__executeServer(opts));
var startAutopilot = createServerFn({ method: "POST" }).handler(startAutopilot_createServerFn_handler, async () => {
	const { startEngine } = await import("./desk.server-DjhuHAuP.mjs");
	return startEngine();
});
var stopAutopilot_createServerFn_handler = createServerRpc({
	id: "233eb96240e8d41ac8865cf857224dee1f0076f219dab9247bca038ca58a75f3",
	name: "stopAutopilot",
	filename: "src/lib/gods/api.ts"
}, (opts) => stopAutopilot.__executeServer(opts));
var stopAutopilot = createServerFn({ method: "POST" }).handler(stopAutopilot_createServerFn_handler, async () => {
	const { stopEngine } = await import("./desk.server-DjhuHAuP.mjs");
	return stopEngine();
});
var tripEmergency_createServerFn_handler = createServerRpc({
	id: "88c6db0646ba2e383d3a7c7e12f6dd67b35a8a6962dbc5bae2c040232b729450",
	name: "tripEmergency",
	filename: "src/lib/gods/api.ts"
}, (opts) => tripEmergency.__executeServer(opts));
var tripEmergency = createServerFn({ method: "POST" }).handler(tripEmergency_createServerFn_handler, async () => {
	const { emergencyStop } = await import("./desk.server-DjhuHAuP.mjs");
	return emergencyStop();
});
var liftEmergency_createServerFn_handler = createServerRpc({
	id: "23d4e672669d4417d4d0671de09896034856ff348a779b2620e762cf85763c0c",
	name: "liftEmergency",
	filename: "src/lib/gods/api.ts"
}, (opts) => liftEmergency.__executeServer(opts));
var liftEmergency = createServerFn({ method: "POST" }).handler(liftEmergency_createServerFn_handler, async () => {
	const { clearEmergency } = await import("./desk.server-DjhuHAuP.mjs");
	return clearEmergency();
});
var closeAll_createServerFn_handler = createServerRpc({
	id: "12134aecc7b7cac6439e5bd9df384a27aefcfc8f3f78352a3b06c67d7253abd0",
	name: "closeAll",
	filename: "src/lib/gods/api.ts"
}, (opts) => closeAll.__executeServer(opts));
var closeAll = createServerFn({ method: "POST" }).handler(closeAll_createServerFn_handler, async () => {
	const { closeAllLive } = await import("./desk.server-DjhuHAuP.mjs");
	return closeAllLive();
});
var closeOne_createServerFn_handler = createServerRpc({
	id: "fdedc33ce9ef33f4f51b2e789027e5d1ea761b712209f44e678928a0e3552120",
	name: "closeOne",
	filename: "src/lib/gods/api.ts"
}, (opts) => closeOne.__executeServer(opts));
var closeOne = createServerFn({ method: "POST" }).validator((input) => object({ positionPubkey: string().min(32).max(64) }).parse(input)).handler(closeOne_createServerFn_handler, async ({ data }) => {
	const { closeLivePosition } = await import("./desk.server-DjhuHAuP.mjs");
	return closeLivePosition(data.positionPubkey);
});
var protectPosition_createServerFn_handler = createServerRpc({
	id: "067a9cbeebd28a5c5ce596a13b008b16bf29e70c96aeab513e9f7fa6c51c0bd5",
	name: "protectPosition",
	filename: "src/lib/gods/api.ts"
}, (opts) => protectPosition.__executeServer(opts));
var protectPosition = createServerFn({ method: "POST" }).validator((input) => object({
	positionPubkey: string().min(32).max(64),
	triggerPriceUsd: number().positive(),
	requestType: _enum(["tp", "sl"])
}).parse(input)).handler(protectPosition_createServerFn_handler, async ({ data }) => {
	const { requestProtect } = await import("./desk.server-DjhuHAuP.mjs");
	return requestProtect(data);
});
var saveWallet_createServerFn_handler = createServerRpc({
	id: "be7e49e2424345bb444f3a69f16168e08bc15326b70b27aa3aa727b99b00a238",
	name: "saveWallet",
	filename: "src/lib/gods/api.ts"
}, (opts) => saveWallet.__executeServer(opts));
var saveWallet = createServerFn({ method: "POST" }).validator((input) => object({ address: string().max(120).nullable() }).parse(input)).handler(saveWallet_createServerFn_handler, async ({ data }) => {
	const { setWatchWallet } = await import("./desk.server-DjhuHAuP.mjs");
	return setWatchWallet(data.address);
});
var requestProposal_createServerFn_handler = createServerRpc({
	id: "f6aa87f07c4ea06de0c5f1b964a39e98edd9489d9a65e5f159fad689082485c2",
	name: "requestProposal",
	filename: "src/lib/gods/api.ts"
}, (opts) => requestProposal.__executeServer(opts));
var requestProposal = createServerFn({ method: "POST" }).validator((input) => trade.parse(input)).handler(requestProposal_createServerFn_handler, async ({ data }) => {
	const { proposeTrade } = await import("./desk.server-DjhuHAuP.mjs");
	return proposeTrade(data);
});
var submitSignature_createServerFn_handler = createServerRpc({
	id: "31696077d859e7fdf2bb03db8025a3be30b92546712eb2313ab1b2e35da3cb3c",
	name: "submitSignature",
	filename: "src/lib/gods/api.ts"
}, (opts) => submitSignature.__executeServer(opts));
var submitSignature = createServerFn({ method: "POST" }).validator((input) => object({
	orderId: string().min(4).max(80),
	signature: string().min(32).max(120)
}).parse(input)).handler(submitSignature_createServerFn_handler, async ({ data }) => {
	const { submitSignature: confirm } = await import("./desk.server-DjhuHAuP.mjs");
	return confirm(data);
});
var relaySigned_createServerFn_handler = createServerRpc({
	id: "d3aa2aa47f9f4bb28226748c41f9ec7949bf480f90c36bcd40ecac426692f342",
	name: "relaySigned",
	filename: "src/lib/gods/api.ts"
}, (opts) => relaySigned.__executeServer(opts));
var relaySigned = createServerFn({ method: "POST" }).validator((input) => object({
	orderId: string().min(4).max(80),
	signedTxBase64: string().min(32).max(2e4)
}).parse(input)).handler(relaySigned_createServerFn_handler, async ({ data }) => {
	const { relaySigned: relay } = await import("./desk.server-DjhuHAuP.mjs");
	return relay(data);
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
	const { runStoredBacktest } = await import("./desk.server-DjhuHAuP.mjs");
	return runStoredBacktest(data.asset, data.strategy);
});
var setProvider_createServerFn_handler = createServerRpc({
	id: "f31cf59b92a2c58ec5b4a74581fd8a8be58f70dec8deffc314892d17211f7d73",
	name: "setProvider",
	filename: "src/lib/gods/api.ts"
}, (opts) => setProvider.__executeServer(opts));
var setProvider = createServerFn({ method: "POST" }).validator((input) => object({
	id: string().max(40),
	enabled: boolean()
}).parse(input)).handler(setProvider_createServerFn_handler, async ({ data }) => {
	const { setProviderEnabled } = await import("./desk.server-DjhuHAuP.mjs");
	return setProviderEnabled(data);
});
var testProvider_createServerFn_handler = createServerRpc({
	id: "616968d780fbaaf52a8dcde221774bda64fae3a07b794022b6a88504e2c411a7",
	name: "testProvider",
	filename: "src/lib/gods/api.ts"
}, (opts) => testProvider.__executeServer(opts));
var testProvider = createServerFn({ method: "POST" }).validator((input) => object({ id: string().max(40) }).parse(input)).handler(testProvider_createServerFn_handler, async ({ data }) => {
	const { testProvider: test } = await import("./desk.server-DjhuHAuP.mjs");
	return test(data.id);
});
var saveFees_createServerFn_handler = createServerRpc({
	id: "8952c2922f6e8777693452ce6e2a139e33d3e58cccd2ffab96bc374233f76529",
	name: "saveFees",
	filename: "src/lib/gods/api.ts"
}, (opts) => saveFees.__executeServer(opts));
var saveFees = createServerFn({ method: "POST" }).validator((input) => object({
	planName: string().max(40).optional(),
	monthlyUsd: number().optional(),
	tradingFeeBps: number().optional(),
	automationFeeUsd: number().optional(),
	treasury: string().max(64).nullable().optional()
}).parse(input)).handler(saveFees_createServerFn_handler, async ({ data }) => {
	const { saveFees: save } = await import("./desk.server-DjhuHAuP.mjs");
	return save(data);
});
var quoteFee_createServerFn_handler = createServerRpc({
	id: "12749c4e38b0e5dc5d0b7e21a1a3ed18306a2c2d826ee54307859cbaa940397c",
	name: "quoteFee",
	filename: "src/lib/gods/api.ts"
}, (opts) => quoteFee.__executeServer(opts));
var quoteFee = createServerFn({ method: "POST" }).handler(quoteFee_createServerFn_handler, async () => {
	const { createFeeQuote } = await import("./desk.server-DjhuHAuP.mjs");
	return createFeeQuote();
});
var verifyFee_createServerFn_handler = createServerRpc({
	id: "07ad4465ffd58bd28f80e5f34fafef66640c9834df6b9b0055aa9e540650ea3e",
	name: "verifyFee",
	filename: "src/lib/gods/api.ts"
}, (opts) => verifyFee.__executeServer(opts));
var verifyFee = createServerFn({ method: "POST" }).validator((input) => object({
	reference: string().min(4).max(80),
	signature: string().min(32).max(120)
}).parse(input)).handler(verifyFee_createServerFn_handler, async ({ data }) => {
	const { verifyFeePayment } = await import("./desk.server-DjhuHAuP.mjs");
	return verifyFeePayment(data);
});
export { closeAll_createServerFn_handler, closeOne_createServerFn_handler, getDesk_createServerFn_handler, liftEmergency_createServerFn_handler, protectPosition_createServerFn_handler, quoteFee_createServerFn_handler, relaySigned_createServerFn_handler, requestProposal_createServerFn_handler, runBacktest_createServerFn_handler, saveFees_createServerFn_handler, saveWallet_createServerFn_handler, setProvider_createServerFn_handler, startAutopilot_createServerFn_handler, stopAutopilot_createServerFn_handler, submitSignature_createServerFn_handler, testProvider_createServerFn_handler, tripEmergency_createServerFn_handler, updatePolicy_createServerFn_handler, verifyFee_createServerFn_handler };
