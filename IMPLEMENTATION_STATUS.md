# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.

| Area | Status | Note |
| --- | --- | --- |
| Mobile desk | IMPLEMENTED | Home, trade, autopilot, signals, analytics, wallet, limits |
| Jupiter market stats | INTEGRATED | v2 market-stats for SOL, ETH, wBTC |
| Reference candles | INTEGRATED | Binance 15m, Coinbase fallback |
| Strategy engine | TESTED | Nine strategies, version 1.0.0 |
| Risk engine | TESTED | Loss, drawdown, streak, liquidity, slippage, leverage, liq distance |
| Paper lifecycle | TESTED | Open, stop, target, flatten, no duplicate key, no reopen after stop |
| Emergency stop | TESTED | Blocks entries and reopening |
| Background tick | IMPLEMENTED | In-process interval plus request tick, DB lock, job row |
| Jupiter increase proposal | IMPLEMENTED | Unsigned only. Broadcast is not implemented |
| Live signing | BLOCKED | No KMS, no delegate, no key material |
| 250x autopilot | BLOCKED | Manual paper / unsigned quote only, after explicit phrase |
| Account auth / RBAC | PLANNED | Single operator desk. No seed phrase. No user table population |
| Cloud Run worker | PLANNED | Preview worker dies with the server process |
| Backtest | IMPLEMENTED | Walks stored candles. Not a live claim |
| Database | IMPLEMENTED | migrations/0002_jupiter_gods.sql |
