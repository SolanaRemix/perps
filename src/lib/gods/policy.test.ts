import assert from "node:assert/strict";
import test from "node:test";
import { inspectTransaction, JUPITER_PERPS_PROGRAM, JUPITER_POSITION_SLOTS } from "./instruction-policy.ts";
import { balancedLimits, collateralForRisk } from "./risk-profile.ts";

function compact(n: number): Buffer {
  return Buffer.from([n]);
}

function legacy(keys: Buffer[], programIndex: number, data: Buffer): string {
  const header = Buffer.from([1, 0, keys.length > 1 ? 1 : 0]);
  const message = Buffer.concat([
    header,
    compact(keys.length),
    Buffer.concat(keys),
    Buffer.alloc(32, 7),
    compact(1),
    Buffer.from([programIndex]),
    compact(0),
    compact(data.length),
    data,
  ]);
  return Buffer.concat([compact(1), Buffer.alloc(64), message]).toString("base64");
}

const SYSTEM = Buffer.alloc(32, 0);
const PERPS = Buffer.from("05b1f3caf19462ef8760f0abde75cd3d9ee31b3a32c620e894122e9c9b8145fa", "hex");

test("a system transfer is denied even if Jupiter Perps is also present", () => {
  const transfer = Buffer.alloc(12);
  transfer.writeUInt32LE(2, 0);
  const tx = legacy([SYSTEM, PERPS], 0, transfer);
  const review = inspectTransaction(tx);
  assert.equal(review.ok, false);
  assert.equal(review.hard, true);
  assert.match(review.reason, /System program transfers are denied/);
});

test("a Jupiter Perps instruction without a system transfer passes the allowlist", () => {
  const tx = legacy([PERPS, SYSTEM], 0, Buffer.from([1, 2, 3, 4]));
  const review = inspectTransaction(tx);
  assert.equal(review.ok, true);
  assert.equal(review.programs[0], JUPITER_PERPS_PROGRAM);
});

test("garbage bytes are a hard refuse", () => {
  const review = inspectTransaction(Buffer.from("not-a-transaction").toString("base64"));
  assert.equal(review.hard, true);
  assert.equal(review.ok, false);
});

test("balanced pilot sizes off authorized capital and caps leverage at 3x", () => {
  const limits = balancedLimits(1000);
  assert.equal(limits.leverageLimit, 3);
  assert.equal(limits.maxDrawdownPct, 6);
  assert.equal(limits.dailyLossLimitUsd, 20);
  assert.equal(limits.maxOpenPositions, 3);
  const collateral = collateralForRisk(1000, 0.02, 3);
  assert.ok(Math.abs(collateral - 1000 * 0.005 / 0.02 / 3) < 1e-9);
  assert.equal(JUPITER_POSITION_SLOTS.length, 9);
});
