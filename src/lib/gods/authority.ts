import type { Asset } from "./markets.ts";
import type { Policy } from "./types.ts";

/** Names that must never be present. Values are not read into logs or responses. */
export const FORBIDDEN_KEY_ENV = [
  "SOLANA_PRIVATE_KEY",
  "PRIVATE_KEY",
  "WALLET_SECRET",
  "SEED_PHRASE",
  "MNEMONIC",
] as const;

export type SignerStatus = "BLOCKED";

export type DelegatedGrant = {
  status: SignerStatus;
  publicKey: null;
  markets: Asset[];
  maxLeverage: number;
  maxCollateralUsd: number;
  expiresAt: number | null;
  reason: string;
};

export type SimulationClass = {
  passed: boolean;
  /** A simulation is never a broadcast and never an execution. */
  executable: false;
  status: "SIMULATED" | "SIMULATION_FAILED" | "BLOCKED";
  detail: string;
};

export type BreakerInput = {
  verifiedBook: boolean;
  emergency: boolean;
  authorizedUsd: number;
  allocatedUsd: number;
  unrealizedUsd: number | null;
  realizedTodayUsd: number;
  dailyLossLimitUsd: number;
  maxDrawdownPct: number;
};

export type ReconcilePlan = {
  matched: string[];
  closedLocal: string[];
  remoteOnly: string[];
  changed: boolean;
};

const SECRET = /seed|mnemonic|private key/i;

export function assertNoKeyMaterial(env: Record<string, string | undefined>): void {
  for (const name of FORBIDDEN_KEY_ENV) {
    if (env[name]?.trim()) {
      throw new Error(
        `Refusing the trade path because ${name} is set. Remove it. This process does not accept private keys or seed phrases.`,
      );
    }
  }
}

export function grantFromPolicy(policy: Policy, now = Date.now()): DelegatedGrant {
  const expires = policy.authorizationExpiresAt ? Date.parse(policy.authorizationExpiresAt) : NaN;
  const markets = (["SOL", "ETH", "BTC"] as const).filter((asset) => policy.markets[asset]);
  return {
    status: "BLOCKED",
    publicKey: null,
    markets,
    maxLeverage: policy.leverageLimit,
    maxCollateralUsd: policy.maxCollateralPerPositionUsd,
    expiresAt: Number.isFinite(expires) ? expires : null,
    reason:
      now && policy.emergency
        ? "Kill switch is latched. Delegated signing stays blocked."
        : "No KMS, HSM, or MPC signer is injected. The allowlist and leverage cap still apply to unsigned Jupiter builds.",
  };
}

export function assertTradeAuthority(
  policy: Policy,
  req: { asset: Asset; leverage: number; collateralUsd: number; mode: "manual" | "autopilot" },
  now = Date.now(),
): string[] {
  const reasons: string[] = [];
  if (policy.emergency) reasons.push("Kill switch is on. New transactions are blocked.");
  const grant = grantFromPolicy(policy, now);
  if (!grant.markets.includes(req.asset)) reasons.push(`${req.asset} is outside the market allowlist.`);
  const autopilotCap = Math.min(grant.maxLeverage, 10);
  if (req.mode === "autopilot" && req.leverage > autopilotCap + 1e-9) {
    reasons.push(`Autopilot leverage is above the delegated cap of ${autopilotCap}x.`);
  }
  if (req.leverage > 250 + 1e-9) reasons.push("Leverage is above the Jupiter JLP ceiling of 250x.");
  if (req.collateralUsd > grant.maxCollateralUsd + 1e-6) {
    reasons.push("Collateral is above the delegated per-position cap.");
  }
  if (grant.expiresAt != null && req.mode === "autopilot" && now > grant.expiresAt) {
    reasons.push("Delegated authorization has expired.");
  }
  return reasons;
}

/**
 * Vault injection point. There is no default signer.
 * A future KMS client must be passed in by the host. This function never constructs one.
 */
export function resolveVaultSigner(env: Record<string, string | undefined>): {
  signer: null;
  status: SignerStatus;
  reason: string;
} {
  assertNoKeyMaterial(env);
  if (env.GODS_KMS_KEY_ID?.trim() || env.GODS_VAULT_KEY?.trim()) {
    return {
      signer: null,
      status: "BLOCKED",
      reason: "A vault key id is set, but no KMS client is linked in this build. Signing stays blocked.",
    };
  }
  return {
    signer: null,
    status: "BLOCKED",
    reason: "No delegated signer is injected.",
  };
}

export function classifySimulation(value: { err?: unknown } | null | undefined): SimulationClass {
  if (!value) {
    return {
      passed: false,
      executable: false,
      status: "BLOCKED",
      detail: "No simulation result. Nothing was submitted.",
    };
  }
  if (value.err) {
    const detail = typeof value.err === "string" ? value.err : JSON.stringify(value.err);
    return {
      passed: false,
      executable: false,
      status: "SIMULATION_FAILED",
      detail: `Pre-trade simulation failed: ${detail}. Not submitted.`,
    };
  }
  return {
    passed: true,
    executable: false,
    status: "SIMULATED",
    detail: "Mainnet simulation returned no program error. The transaction is still unsigned and was not broadcast.",
  };
}

export function evaluateBreakers(input: BreakerInput): { trip: boolean; reason: string | null } {
  if (input.emergency) return { trip: true, reason: "Kill switch is on." };
  if (!input.verifiedBook) {
    return { trip: false, reason: null };
  }
  if (input.allocatedUsd > input.authorizedUsd + 1e-6) {
    return { trip: true, reason: "Open collateral is above authorized trading capital." };
  }
  if (input.realizedTodayUsd <= -input.dailyLossLimitUsd) {
    return { trip: true, reason: "Daily loss limit reached. Kill switch latched." };
  }
  const unrealized = input.unrealizedUsd ?? 0;
  const loss = Math.min(0, input.realizedTodayUsd) + Math.min(0, unrealized);
  const drawdown = input.authorizedUsd > 0 ? (Math.abs(loss) / input.authorizedUsd) * 100 : 0;
  if (loss < 0 && drawdown >= input.maxDrawdownPct) {
    return { trip: true, reason: "Drawdown breaker latched the kill switch." };
  }
  return { trip: false, reason: null };
}

export function planReconciliation(localOpenIds: string[], remoteIds: string[]): ReconcilePlan {
  const remote = new Set(remoteIds);
  const local = new Set(localOpenIds);
  const matched = localOpenIds.filter((id) => remote.has(id));
  const closedLocal = localOpenIds.filter((id) => !remote.has(id));
  const remoteOnly = remoteIds.filter((id) => !local.has(id));
  return {
    matched,
    closedLocal,
    remoteOnly,
    changed: closedLocal.length > 0 || remoteOnly.length > 0,
  };
}

export function claimIdempotency(existingKeys: string[], key: string): { ok: boolean; reason?: string } {
  if (!key || SECRET.test(key)) return { ok: false, reason: "Idempotency key is missing or unsafe." };
  if (existingKeys.includes(key)) return { ok: false, reason: "Duplicate order suppressed." };
  return { ok: true };
}
