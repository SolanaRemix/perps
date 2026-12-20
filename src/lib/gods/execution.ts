/** Live-trade status. A quote, a built transaction, or a signature alone is not EXECUTED. */

export const LIVE_BLOCK_LABEL = "BLOCKED — LIVE EXECUTION UNAVAILABLE";

export const CUSTODY_DISCLOSURE =
  "Non-custodial watch. This app stores a public address only. It does not create, store, or ask for a seed phrase or private key. Background signing is blocked because no delegated signer, MPC, or KMS/HSM is configured. You sign in your own wallet. A trade is EXECUTED only after Solana mainnet confirmation and a Jupiter position reconciliation.";

export type ChainStatus =
  | "BLOCKED"
  | "RISK_REJECTED"
  | "AWAITING_SIGNATURE"
  | "SUBMITTED"
  | "CONFIRMED_UNRECONCILED"
  | "EXECUTED"
  | "FAILED";

export function classifyExecution(input: {
  riskApproved: boolean;
  hasSignedTransaction: boolean;
  signature: string | null;
  chainConfirmed: boolean;
  chainError: boolean;
  reconciled: boolean;
}): ChainStatus {
  if (!input.riskApproved) return "RISK_REJECTED";
  if (input.chainError) return "FAILED";
  if (input.signature && input.chainConfirmed && input.reconciled) return "EXECUTED";
  if (input.signature && input.chainConfirmed) return "CONFIRMED_UNRECONCILED";
  if (input.signature) return "SUBMITTED";
  if (input.hasSignedTransaction) return "AWAITING_SIGNATURE";
  return "BLOCKED";
}

/** EXECUTED is the only status that may be shown as a completed trade. */
export function isExecuted(status: ChainStatus): boolean {
  return status === "EXECUTED";
}

export const MAINNET_GENESIS = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
export const MAINNET_RPC = "https://api.mainnet-beta.solana.com";

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,88}$/;

export function assertSolanaSignature(value: string): string {
  const trimmed = value.trim();
  if (/\s/.test(trimmed) || /seed|mnemonic|private/i.test(trimmed)) {
    throw new Error("Paste a transaction signature only. Seed phrases are rejected.");
  }
  if (!BASE58.test(trimmed) || trimmed.length < 64) {
    throw new Error("That is not a Solana transaction signature.");
  }
  return trimmed;
}

export function assertMainnetUrl(value: string, kind: "perps" | "rpc"): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${kind} URL is not valid.`);
  }
  if (url.protocol !== "https:") throw new Error(`${kind} URL must be https.`);
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host === "127.0.0.1") {
    throw new Error("Local endpoints are rejected.");
  }
  if (/devnet|testnet/.test(host) || /devnet|testnet/.test(url.pathname)) {
    throw new Error("Devnet and testnet endpoints are rejected. Production trading is mainnet only.");
  }
  if (kind === "perps" && host !== "perps-api.jup.ag") {
    throw new Error("Jupiter perpetuals calls must use perps-api.jup.ag.");
  }
  if (kind === "perps" && !url.pathname.startsWith("/v1") && !url.pathname.startsWith("/v2")) {
    throw new Error("Jupiter perpetuals path must be /v1 or /v2.");
  }
  return url.toString();
}

/** Jupiter quote and position USD integers use 6 decimal places. Human strings are left as-is. */
export function usdFromProvider(value: unknown, scale: "raw6" | "human"): number | null {
  if (value == null || value === "") return null;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return scale === "raw6" ? value / 1_000_000 : value;
  }
  const text = String(value).trim();
  if (!text) return null;
  const n = Number(text);
  if (!Number.isFinite(n)) return null;
  if (scale === "human" || text.includes(".")) return n;
  return n / 1_000_000;
}
