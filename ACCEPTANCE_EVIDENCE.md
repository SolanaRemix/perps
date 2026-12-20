# Acceptance evidence

1. Build: recorded after `npm run build` in this workspace.
2. Mobile UI: browser smoke on a phone-sized viewport.
3. Wallet: public address only. Seed-like input is rejected in `assertPublicAddress`.
4. Market data: `GET /v2/market-stats` for the three JLP mints. Prices are not hardcoded.
5. Jupiter contract: increase requests that do not return `serializedTxBase64` are stored as rejected and are not treated as fills.
6. Manual trade construction: paper fill and unsigned proposal are separate actions.
7. Real signing: BLOCKED. No signature column is written for paper or proposals.
8. Transaction confirmation: not claimed. There is no broadcast.
9. Position reconciliation: paper book is read back from `positions` on every tick.
10. Worker restart: tick state is in Postgres. The interval is re-armed by the next read.
11. Risk limits: server `reviewEntry` / `planTick`. Unit tests cover daily loss, stale marks, disagreement, leverage phrase, and duplicates.
12. Full automation authorization: paper only, 24h expiry, explicit start.
13. Automatic close: stop, liquidation, max hold, and flatten.
14. Conditional reopen: unit test. Off, and conditional-after-stop, do not open.
15. Emergency: unit test plus the Emergency control. Clearing it does not start the engine.
16. Audit: `audit_logs`, `orders`, `executions`, `trade_history`, `automation_events`.
17. Backups: not tested. Preview database is in-memory. Deployed Neon backups are a platform concern.
18. Deployment health: `/api/health` reports worker state. Cloud Run is not provisioned.
19. Tests: `src/lib/gods/engine.test.ts`.
20. Docs match this build. Live trading is not marked VERIFIED.
