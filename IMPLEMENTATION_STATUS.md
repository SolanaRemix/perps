# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.

| Feature | Status | Files | Tests | Result | Blocker |
| --- | --- | --- | --- | --- | --- |
| Paper trading removal | IMPLEMENTED | `desk.server.ts`, `shell.tsx`, migration `0003` | Engine suite | Open paper fills are not written. Existing `venue=paper` rows are voided. | None for removal. |
| Jupiter market stats and pool | INTEGRATED | `jupiter.server.ts` | Live `market-stats` and `pool-info` answered in this session | Prices come from the API | Host must be reachable at runtime. |
| Jupiter increase / decrease / TP-SL / close-all | IMPLEMENTED | `jupiter.server.ts` | Schema checked against the published OpenAPI | Unsigned tx required or the order is rejected | Not a fill until signed and reconciled. |
| Mainnet confirmation | IMPLEMENTED | `execution.ts`, `desk.server.ts` | Unit: signature without reconciliation is not EXECUTED | Devnet URLs throw | No authorized mainnet test transaction was sent. |
| Capital limits | TESTED | `risk.ts`, `types.ts` | `authorized capital is a hard limit` | Rejects collateral above remaining authorization | User must set the number. Default is $1,000. |
| Risk engine and signals | TESTED | `engine.ts`, `strategies.ts` | Trend intent, stale mark, loss halt, reopen, duplicate key | Intents are labeled "not a fill" | Worker cannot sign. |
| Autonomous worker | INTEGRATED | `desk.server.ts` | Lock, job row, 15s interval | Survives in-process restart by re-arming on the next read | Not a separate Cloud Run service. Dies if this Node process dies. |
| Wallet | IMPLEMENTED | `jupiter.server.ts` | Public-address reject path | Seed-like input is refused | Delegated signer BLOCKED. No KMS. |
| Provider plugins | IMPLEMENTED | `providers.ts`, `desk.server.ts` | Connection tests call the real endpoints when the user presses Test | Gemini cannot be verified | Credential vault BLOCKED without KMS. |
| SOL billing | IMPLEMENTED | `desk.server.ts`, `billing_ledger` | Confirmation path rejects unconfirmed signatures | Default fee is $0. No treasury is configured, so paid activation is BLOCKED | Need a treasury address and a real transfer to mark PAID. |
| Admin boundary | IMPLEMENTED | `saveFees` vs `savePolicy` | Fee writes do not take a capital field | Audited | Single-operator desk. No second admin login. |
| Historical study | IMPLEMENTED | `runBacktest` | Study helper remains internal | Labeled historical. Not shown as account P&L | Not a live claim. |
| Live signing and production gates | BLOCKED | `signer_authorizations` | — | — | No KMS/HSM, no user-authorized delegate, no funded mainnet test. |

Production-ready is not claimed.
