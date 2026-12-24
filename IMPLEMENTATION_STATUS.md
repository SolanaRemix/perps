# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.

Repository: [SolanaRemix/perps](https://github.com/SolanaRemix/perps) `main`. This workspace is that checkout. Backend modules were not replaced.

| Feature | Status | Files | Tests | Result | Blocker |
| --- | --- | --- | --- | --- | --- |
| Premium glass desk | IMPLEMENTED | `src/components/desk/shell.tsx`, `src/styles.css` | Render check after this change | Seven sections: Home, Trade, Auto, Signal, Stats, Wallet, Setup | Visual QA is local preview, not a production traffic claim. |
| Jupiter market stats and pool | INTEGRATED | `jupiter.server.ts` | Live `market-stats` and `pool-info` answered in a prior session | Prices come from the API | Host must be reachable at runtime. |
| Jupiter increase / decrease / TP-SL / close-all | IMPLEMENTED | `jupiter.server.ts` | Schema checked against the published OpenAPI | Unsigned tx required or the order is rejected | Not a fill until signed and reconciled. |
| Mainnet confirmation | IMPLEMENTED | `execution.ts`, `desk.server.ts` | Unit: signature without reconciliation is not EXECUTED | Devnet URLs throw | No authorized mainnet test transaction was sent. |
| Capital limits | TESTED | `risk.ts`, `types.ts`, Auto tab | `authorized capital is a hard limit` | Rejects collateral above remaining authorization | User must set the number. Default is $1,000. |
| Risk engine and signals | TESTED | `engine.ts`, `strategies.ts` | Trend intent, stale mark, loss halt, reopen, duplicate key | Intents are labeled "not a fill" | Worker cannot sign. |
| Trade ticket estimates | IMPLEMENTED | `shell.tsx` uses `reviewEntry` | Same risk functions as the server | Button stays disabled when the preview rejects | Server re-checks. Estimate is not a Jupiter quote. |
| Autonomous worker | INTEGRATED | `desk.server.ts` | Lock, job row, 15s interval | Survives in-process restart by re-arming on the next read | Not a separate Cloud Run service. Dies if this Node process dies. |
| Wallet | IMPLEMENTED | `jupiter.server.ts` | Public-address reject path | Seed-like input is refused | Delegated signer BLOCKED. No KMS. |
| Authentication and tenant isolation | IMPLEMENTED | `tenant.ts`, `api.ts` auth middleware, migration `0005_operator_scope.sql` | `tenant.test.ts` hides the other operator's row. Sign-in flag remains false. | Every desk read and write for wallets, orders, positions, policy, fees, billing, notifications, and audit uses the operator id. With auth off that id is `dev-user`. | Sign-in itself is BLOCKED: `VITE_AUTH_ENABLED` stays false so the preview is not put behind an unverified broker login. Live trading stays blocked. |
| Provider plugins | IMPLEMENTED | `providers.ts`, `desk.server.ts` | Connection tests call the real endpoints when the user presses Test | Gemini cannot be verified | Credential vault BLOCKED without KMS. |
| SOL billing | IMPLEMENTED | `desk.server.ts`, `billing_ledger` | Confirmation path rejects unconfirmed signatures | Default fee is $0. No treasury is configured, so paid activation is BLOCKED | Need a treasury address and a real transfer to mark PAID. |
| CI | TESTED | `scripts/grok-pwa-shared.mjs`, `scripts/migration-plan.test.mjs` | PWA + migration suites 56/56 after the fix | Share-card tests no longer read this app's `public/og.jpg` when `cwd` is omitted. Auth schema assertion allows app SQL. | GitHub Actions re-run is still required after push. |
| Execution venue | INTEGRATED | `venue.ts`, `jupiter.server.ts` | `production.test.ts` refuses paper, mock, and dry-run venue names | The only adapter calls Jupiter Perps and mainnet RPC | Not a fill. |
| Pre-trade simulation | IMPLEMENTED | `simulateUnsignedTransaction`, `classifySimulation` | Fixture: program error is `SIMULATION_FAILED` and is not `EXECUTED` | A clean simulation is still unsigned | RPC must answer at request time or the proposal is BLOCKED. |
| Idempotent orders | IMPLEMENTED | `claimIdempotency`, `proposeTrade` | Duplicate key test | Same manual ticket inside one minute is refused | Does not retry a rejected key forever. |
| Startup reconciliation | IMPLEMENTED | `planReconciliation`, `reconciliation_runs` | Local-only / remote-only plan test | Absent local rows are closed without realized P&L | Requires a verified Jupiter position response. |
| Margin and drawdown breakers | TESTED | `evaluateBreakers` | Unverified book does not trip; verified margin and drawdown do | Latches the existing kill switch | No trip when Jupiter positions are down. |
| Kill switch | INTEGRATED | Home and Auto, `policy.emergency` | Emergency test plus authority rejection | Stops new risk. Clearing it does not arm the engine | Does not move collateral by itself. |
| Instruction allowlist | TESTED | `instruction-policy.ts`, relay path in `desk.server.ts` | `policy.test.ts` denies a crafted system transfer and accepts a Perps-only instruction | Relay throws before `transaction/execute` when the review fails | Address-lookup transactions are refused rather than guessed. Not a fill. |
| Balanced pilot caps | TESTED | `risk-profile.ts`, Auto tab | `balancedLimits(1000)` is 3x, 6% drawdown, $20 daily | Owner must save. Does not arm or sign | Not a performance result. |
| Delegated signer / KMS | BLOCKED | `resolveVaultSigner`, `signer_authorizations` | Vault key id still returns `signer: null` | Private-key env names are refused | No KMS client is linked. Live execution stays BLOCKED. |

Production-ready is not claimed. A constructed transaction is not an executed trade.
