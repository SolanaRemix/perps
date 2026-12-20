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
| Authentication and tenant isolation | BLOCKED | `.grok/app-env.json` pins auth off | `the template ships auth off` | Sign-in was not switched on | Desk rows are a single operator. Enabling accounts without `user_id` scoping would not be isolation. Live trading stays off while auth is off. |
| Provider plugins | IMPLEMENTED | `providers.ts`, `desk.server.ts` | Connection tests call the real endpoints when the user presses Test | Gemini cannot be verified | Credential vault BLOCKED without KMS. |
| SOL billing | IMPLEMENTED | `desk.server.ts`, `billing_ledger` | Confirmation path rejects unconfirmed signatures | Default fee is $0. No treasury is configured, so paid activation is BLOCKED | Need a treasury address and a real transfer to mark PAID. |
| CI | TESTED | `scripts/grok-pwa-shared.mjs`, `scripts/migration-plan.test.mjs` | PWA + migration suites 56/56 after the fix | Share-card tests no longer read this app's `public/og.jpg` when `cwd` is omitted. Auth schema assertion allows app SQL. | GitHub Actions re-run is still required after push. |
| Live signing and production gates | BLOCKED | `signer_authorizations` | — | — | No KMS/HSM, no user-authorized delegate, no funded mainnet test. |

Production-ready is not claimed. A constructed transaction is not an executed trade.
