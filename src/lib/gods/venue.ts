import {
  checkJupiterHealth,
  confirmMainnetSignature,
  fetchPositions,
  requestCloseAll,
  requestDecrease,
  requestIncrease,
  requestTpsl,
  simulateUnsignedTransaction,
  type ChainReceipt,
  type LivePosition,
  type TxBuild,
} from "./jupiter.server.ts";
import type { Asset } from "./markets.ts";
import type { Side } from "./types.ts";
import { classifySimulation, type SimulationClass } from "./authority.ts";

/**
 * The only execution venue. There is no paper implementation and no mock fallback.
 * Methods either call Jupiter / mainnet RPC or fail closed.
 */
export interface VenueAdapter {
  readonly id: "jupiter-jlp";
  readonly network: "solana-mainnet-beta";
  health(): Promise<{ ok: boolean; detail: string }>;
  positions(address: string): Promise<{ ok: boolean; detail: string; rows: LivePosition[] }>;
  increase(input: {
    asset: Asset;
    side: Side;
    collateralUsd: number;
    leverage: number;
    slippageBps: number;
    walletAddress: string;
  }): Promise<TxBuild>;
  decrease: typeof requestDecrease;
  tpsl: typeof requestTpsl;
  closeAll(walletAddress: string): ReturnType<typeof requestCloseAll>;
  simulate(txBase64: string): Promise<SimulationClass>;
  confirm(signature: string): Promise<ChainReceipt>;
}

const jupiterVenue: VenueAdapter = {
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
    if (!raw.ok && raw.err == null && !raw.value) {
      return classifySimulation(null);
    }
    return classifySimulation(raw.value);
  },
  confirm: (signature) => confirmMainnetSignature(signature),
};

export function getVenue(env: Record<string, string | undefined> = process.env): VenueAdapter {
  const requested = (env.GODS_VENUE ?? "jupiter-jlp").trim();
  if (requested !== "jupiter-jlp") {
    throw new Error(`Venue "${requested}" is not installed. Paper, mock, and dry-run venues are refused.`);
  }
  return jupiterVenue;
}
