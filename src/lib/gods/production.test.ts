import assert from "node:assert/strict";
import test from "node:test";
import {
  assertNoKeyMaterial,
  assertTradeAuthority,
  claimIdempotency,
  classifySimulation,
  evaluateBreakers,
  grantFromPolicy,
  planReconciliation,
  resolveVaultSigner,
} from "./authority.ts";
import { classifyExecution, isExecuted } from "./execution.ts";
import { DEFAULT_POLICY } from "./types.ts";
import { getVenue } from "./venue.ts";

const policy = {
  ...DEFAULT_POLICY,
  markets: { ...DEFAULT_POLICY.markets, SOL: true, ETH: false, BTC: false },
  leverageLimit: 3,
  maxCollateralPerPositionUsd: 250,
  maxTradingCapitalUsd: 1000,
  dailyLossLimitUsd: 100,
  maxDrawdownPct: 15,
};

test("venue registry refuses paper, mock, and dry-run names", () => {
  assert.throws(() => getVenue({ GODS_VENUE: "paper" }), /Paper, mock, and dry-run/);
  assert.throws(() => getVenue({ GODS_VENUE: "mock" }), /not installed/);
  assert.throws(() => getVenue({ GODS_VENUE: "dry-run" }), /not installed/);
  const venue = getVenue({ GODS_VENUE: "jupiter-jlp" });
  assert.equal(venue.id, "jupiter-jlp");
  assert.equal(venue.network, "solana-mainnet-beta");
  assert.equal("fillPaper" in venue, false);
  assert.equal("simulate" in venue, true);
});

test("private key material and an unlinked vault both stay blocked", () => {
  assert.throws(() => assertNoKeyMaterial({ SOLANA_PRIVATE_KEY: "never" }), /SOLANA_PRIVATE_KEY/);
  assert.throws(() => resolveVaultSigner({ SEED_PHRASE: "never" }), /SEED_PHRASE/);
  const vault = resolveVaultSigner({ GODS_KMS_KEY_ID: "projects/x/keys/y" });
  assert.equal(vault.signer, null);
  assert.equal(vault.status, "BLOCKED");
  assert.match(vault.reason, /no KMS client/);
  const grant = grantFromPolicy(policy);
  assert.equal(grant.status, "BLOCKED");
  assert.equal(grant.publicKey, null);
  assert.deepEqual(grant.markets, ["SOL"]);
});

test("market allowlist, leverage cap, and kill switch reject before any quote", () => {
  const killed = assertTradeAuthority({ ...policy, emergency: true }, {
    asset: "SOL",
    leverage: 2,
    collateralUsd: 50,
    mode: "manual",
  });
  assert.match(killed.join(" "), /Kill switch/);
  const offMarket = assertTradeAuthority(policy, {
    asset: "ETH",
    leverage: 2,
    collateralUsd: 50,
    mode: "manual",
  });
  assert.match(offMarket.join(" "), /allowlist/);
  const hot = assertTradeAuthority(policy, {
    asset: "SOL",
    leverage: 25,
    collateralUsd: 50,
    mode: "autopilot",
  });
  assert.match(hot.join(" "), /delegated cap/);
  const sized = assertTradeAuthority(policy, {
    asset: "SOL",
    leverage: 2,
    collateralUsd: 900,
    mode: "manual",
  });
  assert.match(sized.join(" "), /per-position cap/);
});

test("breakers trip only on a verified book and never invent a loss", () => {
  const blind = evaluateBreakers({
    verifiedBook: false,
    emergency: false,
    authorizedUsd: 1000,
    allocatedUsd: 5000,
    unrealizedUsd: -400,
    realizedTodayUsd: -200,
    dailyLossLimitUsd: 100,
    maxDrawdownPct: 15,
  });
  assert.equal(blind.trip, false);
  const margin = evaluateBreakers({
    verifiedBook: true,
    emergency: false,
    authorizedUsd: 1000,
    allocatedUsd: 1200,
    unrealizedUsd: 0,
    realizedTodayUsd: 0,
    dailyLossLimitUsd: 100,
    maxDrawdownPct: 15,
  });
  assert.equal(margin.trip, true);
  assert.match(margin.reason ?? "", /collateral/);
  const draw = evaluateBreakers({
    verifiedBook: true,
    emergency: false,
    authorizedUsd: 1000,
    allocatedUsd: 200,
    unrealizedUsd: -160,
    realizedTodayUsd: 0,
    dailyLossLimitUsd: 500,
    maxDrawdownPct: 15,
  });
  assert.equal(draw.trip, true);
  assert.match(draw.reason ?? "", /Drawdown/);
});

test("reconciliation and idempotency do not treat a missing row as a fill", () => {
  const plan = planReconciliation(["local-only", "both"], ["both", "remote-only"]);
  assert.deepEqual(plan.matched, ["both"]);
  assert.deepEqual(plan.closedLocal, ["local-only"]);
  assert.deepEqual(plan.remoteOnly, ["remote-only"]);
  assert.equal(plan.changed, true);
  assert.equal(claimIdempotency(["manual:SOL:long:1"], "manual:SOL:long:1").ok, false);
  assert.equal(claimIdempotency([], "manual:SOL:long:2").ok, true);
});

test("recorded mainnet simulation fixtures are not executions", () => {
  const passed = classifySimulation({ err: null });
  assert.equal(passed.passed, true);
  assert.equal(passed.executable, false);
  assert.equal(passed.status, "SIMULATED");
  const failed = classifySimulation({
    err: { InstructionError: [0, { Custom: 1 }] },
  });
  assert.equal(failed.passed, false);
  assert.equal(failed.status, "SIMULATION_FAILED");
  const missing = classifySimulation(null);
  assert.equal(missing.status, "BLOCKED");
  const chain = classifyExecution({
    riskApproved: true,
    hasSignedTransaction: true,
    signature: null,
    chainConfirmed: false,
    chainError: false,
    reconciled: false,
  });
  assert.equal(isExecuted(chain), false);
  assert.notEqual(chain, "EXECUTED");
});
