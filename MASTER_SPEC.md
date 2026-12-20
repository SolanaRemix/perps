# JUPITER GODS V1.0.0

Single-operator Solana perpetuals desk for Jupiter JLP markets (SOL, ETH, wBTC).

## What is real

- Live marks from `GET https://perps-api.jup.ag/v2/market-stats`.
- 15m reference candles from Binance, with Coinbase as fallback. Entries require both the Jupiter mark and the reference close to agree within 2%.
- Nine deterministic strategies. The ensemble does not accept text as an order.
- Server-side risk limits, idempotency keys, paper position lifecycle, stops, targets, max hold, flatten, emergency stop, and conditional reopen.
- Unsigned Jupiter increase proposals via `POST /v2/positions/increase`. A response is stored as a proposal. It is not broadcast.

## What is blocked

Live autonomous signing. Jupiter position authority is the owner wallet. This deployment has no KMS/HSM and does not generate or store private keys. A connected browser wallet cannot sign after the tab closes. Status: BLOCKED.

Autopilot leverage is capped at 10x. 250x exists only on the manual ticket after the phrase `AUTHORIZE HIGH LEVERAGE`, and only as paper or as an unsigned proposal. JLP documentation lists 1.1x–250x for SOL, ETH, and wBTC. Beta markets are out of scope.

## Operating mode

Default mode is paper. The in-process worker ticks about every 15 seconds while this Node server is alive, and each desk read also ticks. State is Postgres (Neon when deployed, embedded Postgres in preview). Restart recovers from the database. This is not a separate Cloud Run service.

No profit is promised.
