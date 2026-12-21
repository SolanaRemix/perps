# Change manifest

Production-only pass. No paper venue, no mock adapter, no dry-run fallback.

| File | Change |
| --- | --- |
| `src/lib/gods/authority.ts` | New. Allowlist, leverage cap, kill-switch reasons, vault injection that returns null, simulation classification, margin/drawdown breakers, reconciliation plan, idempotency claim. Refuses private-key env names. |
| `src/lib/gods/venue.ts` | New. `VenueAdapter` implemented only by the Jupiter client. Any other `GODS_VENUE` throws. |
| `src/lib/gods/jupiter.server.ts` | Added `simulateUnsignedTransaction` via mainnet `simulateTransaction`. Does not broadcast. |
| `src/lib/gods/desk.server.ts` | Orders go through the venue. Manual tickets are idempotent per minute, simulated before they are stored, and rejected when simulation fails. Startup reconciliation is recorded. Verified margin or drawdown latches the kill switch. |
| `src/lib/gods/markets.ts` | Removed unused `PAPER_SLIPPAGE_BPS`. |
| `src/lib/gods/types.ts` | Account block is explicit: equity only from an open Jupiter book, free cash always null. |
| `src/lib/gods/production.test.ts` | New. Fixture tests. No local validator and no mock venue. |
| `src/components/desk/shell.tsx` | Home shows unverified equity, unread free cash, drawdown, authorization, and the kill switch. |
| `migrations/0004_execution_controls.sql` | Signer row stays BLOCKED. Adds `reconciliation_runs`. |
| `package.json` | Test script includes `production.test.ts`. |
| `IMPLEMENTATION_STATUS.md` | Statuses updated. Signer remains BLOCKED. |
| `ACCEPTANCE_EVIDENCE.md` | Commands and results above. |

Protected and left unchanged: `server/`, `public/__grok/`, `vite.config.ts`, `src/router.tsx`, `src/routes/__root.tsx`, auth helpers, existing Jupiter request builders.

## Verification

```text
npx tsc --noEmit
node --experimental-strip-types --test src/lib/gods/engine.test.ts src/lib/gods/production.test.ts
npm test
npm run build
```

`engine.test.ts` and `production.test.ts`: 20 passed, 0 failed.
`npx tsc --noEmit`: passed.

A localnet or mainnet fork was not started. This environment has no Solana validator, and a fake fork would be a mock. Simulation and confirmation still call Solana mainnet RPC when a real ticket is requested.
