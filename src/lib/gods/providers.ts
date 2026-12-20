export type ProviderSpec = {
  id: "jupiter" | "solana-rpc" | "coingecko" | "gemini";
  name: string;
  description: string;
  registrationUrl: string;
  docsUrl: string;
  required: boolean;
  needsKey: boolean;
  features: string;
};

/** Only providers whose public contracts were checked for this build. */
export const PROVIDER_CATALOG: readonly ProviderSpec[] = [
  {
    id: "jupiter",
    name: "Jupiter Perpetuals",
    description: "Primary venue for JLP market stats, quotes, increase, decrease, and TP/SL transactions.",
    registrationUrl: "https://developers.jup.ag/",
    docsUrl: "https://perps-api.jup.ag/v2/docs",
    required: true,
    needsKey: false,
    features: "Market stats, pool info, positions, trades, unsigned increase/decrease/TP-SL, signed execute relay.",
  },
  {
    id: "solana-rpc",
    name: "Solana mainnet RPC",
    description: "Confirms signatures against mainnet-beta genesis. Devnet URLs are rejected.",
    registrationUrl: "https://solana.com/rpc",
    docsUrl: "https://solana.com/docs/rpc",
    required: true,
    needsKey: false,
    features: "getGenesisHash, getTransaction. Public mainnet endpoint unless you later configure your own mainnet RPC.",
  },
  {
    id: "coingecko",
    name: "CoinGecko",
    description: "Optional reference prices. Not required for Jupiter execution or SOL fee quotes.",
    registrationUrl: "https://www.coingecko.com/en/api",
    docsUrl: "https://docs.coingecko.com/",
    required: false,
    needsKey: false,
    features: "Public simple price. Disabled until you turn it on.",
  },
  {
    id: "gemini",
    name: "Gemini",
    description: "Optional model commentary. This deployment has no KMS, so API keys are not stored.",
    registrationUrl: "https://aistudio.google.com/apikey",
    docsUrl: "https://ai.google.dev/gemini-api/docs",
    required: false,
    needsKey: true,
    features: "Connection test only. The key is not written to the database, logs, or the browser bundle.",
  },
];

export function providerSpec(id: string): ProviderSpec | undefined {
  return PROVIDER_CATALOG.find((row) => row.id === id);
}
