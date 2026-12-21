# JUPITER GODS V1.0.0

Mainnet-only desk for Jupiter JLP perpetuals (SOL, ETH, wBTC). This file is the implementation contract for the app that is actually running. It is not a claim that every external production gate is verified.

## Execution rule

A quote, a serialized transaction, an API response, or a submitted signature is not a completed trade. The only status that means a trade happened is `EXECUTED`, and it requires both a successful Solana mainnet confirmation and a matching Jupiter position read.

If signing is unavailable the desk shows **BLOCKED — LIVE EXECUTION UNAVAILABLE**. It does not open a simulated position, invent a balance, or label a study as profit.

## What is real

- Jupiter `GET /v2/market-stats`, `GET /v2/pool-info`, `GET /v2/positions`, `GET /v2/trades`.
- Unsigned builds from `POST /v2/positions/increase`, `/positions/decrease`, `/positions/close-all`, and `/tpsl`, using the fields in the published OpenAPI document served at `https://perps-api.jup.ag/v2/docs`.
- Optional relay of an already-signed transaction through `POST /v2/transaction/execute`. The returned txid is `SUBMITTED` until `getTransaction` succeeds.
- Mainnet RPC genesis check (`5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d`). Devnet, testnet, and localhost URLs are rejected.
- User capital limits enforced before any build. Authorized capital is not the wallet balance.
- Deterministic strategies plus a risk engine. An AI-style signal cannot bypass the risk engine.
- Public watch address only. No seed phrase, no private key, no delegated signer.
- Desk rows are scoped to one operator id. Sign-in stays off in this build, so that id is the local operator, not a verified multi-user login.

## What is blocked

- Autonomous signing. No KMS, HSM, MPC, or embedded signer is configured. A browser wallet cannot sign after the tab closes, so the worker never broadcasts.
- Gemini credentials. There is no KMS, so keys are not stored and the provider cannot be marked connected.
- Platform SOL charges. Quotes are real against the Jupiter SOL mark, but nothing is credited unless a mainnet transfer to the configured treasury is confirmed. The default fee is zero. No treasury is shipped in the repo.
- Production acceptance. Live signing, custody, and a controlled mainnet fill have not been externally verified.

## Network

Production calls use `https://perps-api.jup.ag/v2`. The OpenAPI server field inside that document says `/v1`; both prefixes answer on the same host. This app does not call devnet.

## Markets

Discovered markets are the three JLP mints in `src/lib/gods/markets.ts`. A market is tradeable only when `market-stats` returns a positive price. There is no invented `getMarkets` endpoint.

## Custody

Non-custodial watch. The platform does not claim a delegated or custodial signer. Background automation that needs a signature stays blocked instead of bypassing the wallet.
