# Acceptance evidence

Checked in this workspace. Anything not listed here is not claimed.

1. Paper mode is gone from the desk. `fillPaper` is not exported. The header says Mainnet and Live blocked. Open rows with `venue = 'paper'` are voided and are not shown as positions.
2. Jupiter `GET /v2/market-stats` for SOL returned a live price string (not a hardcoded mark) during this session. `GET /v2/pool-info` returned liquidity and borrow fields. `GET /v2/positions` for the wrapped-SOL mint returned `{ dataList: [], count: 0 }`.
3. The OpenAPI document embedded at `https://perps-api.jup.ag/v2/docs` lists `/positions/increase`, `/positions/decrease`, `/tpsl`, `/trades`, `/positions/close-all`, and `/transaction/execute`. Increase requires `serializedTxBase64` before this app stores an unsigned build. Execute requires a signed transaction and returns a txid, which this app does not treat as EXECUTED.
4. `classifyExecution` unit checks: no signature is BLOCKED; a confirmed signature without a position match is CONFIRMED_UNRECONCILED; only confirmation plus reconciliation is EXECUTED.
5. `assertMainnetUrl` rejects a devnet host and a non-https Jupiter URL.
6. Capital review rejects collateral above authorized remaining capital.
7. Risk still blocks stale marks, daily-loss halt, duplicate idempotency keys, emergency entries, and reopen-after-stop.
8. Wallet input still rejects seed-like strings in `assertPublicAddress`.
9. Custody copy states non-custodial watch and that delegated signing is blocked. No private key is generated.
10. Provider catalog links to Jupiter developers, Solana RPC docs, CoinGecko, and Gemini. Gemini test throws and does not persist a key.
11. SOL quotes use the Jupiter SOL mark, store USD, rate, SOL amount, and a reference. Status stays BLOCKED when no treasury is set. PAID is written only after a parsed mainnet system transfer covers the quoted lamports. That path was not exercised with a real payment.
12. Worker state is still the in-process interval plus the Postgres lock. `/api/health` reports it. A separate always-on worker is not deployed.
13. No mainnet transaction was signed or broadcast from this environment. Live execution remains BLOCKED.
14. Unit tests live in `src/lib/gods/engine.test.ts`. A green unit run is not mainnet verification.
15. CI failure on run 50671310385 was `npm test` (9 failures) after typecheck passed. Causes: share-card injector read this repo's `src/lib/og/site.json` and `public/og.jpg` when tests omitted `cwd`, and the migration test required `migrations/` to contain no SQL. After the fix, `scripts/grok-pwa-plugin.test.mjs` and `scripts/migration-plan.test.mjs` were 56/56. `tsc --noEmit` exited 0. GitHub has not re-run yet in this note.
16. The trade ticket calls `reviewEntry` before enabling "Build unsigned tx". Disabled state is a preview. The server still rejects. No paper fill path was added.
17. Authentication stays off because `.grok/app-env.json` is pinned and the desk has no per-user rows. Live execution remains BLOCKED, so public real-money trading is not enabled.

## Production control pass

Checked after the venue adapter. Not a claim that a mainnet order was filled.

18. `src/lib/gods/engine.test.ts` and `src/lib/gods/production.test.ts` together: 20 passed, 0 failed.
19. `npx tsc --noEmit` passed.
20. `getVenue({ GODS_VENUE: "paper" })`, `"mock"`, and `"dry-run"` throw. The installed adapter id is `jupiter-jlp`. There is no paper method.
21. `resolveVaultSigner` returns `signer: null` and `BLOCKED`, including when `GODS_KMS_KEY_ID` is set. `assertNoKeyMaterial` throws if `SOLANA_PRIVATE_KEY` or `SEED_PHRASE` is set. The value is not logged.
22. `classifySimulation({ err: null })` is `SIMULATED` with `executable: false`. A recorded `{ InstructionError: [0, { Custom: 1 }] }` fixture is `SIMULATION_FAILED`. Neither status is EXECUTED.
23. `evaluateBreakers` does not trip when the Jupiter book is unverified, even if the numbers look like a large loss. A verified book over authorized collateral, or a verified drawdown past the cap, latches the kill switch.
24. `planReconciliation(["local-only", "both"], ["both", "remote-only"])` splits matched, local-absent, and remote-only ids. Absence is not booked as realized P&L.
25. No Solana localnet or fork was started. This environment has no validator. A fake fork would be a mock, so it was not added. Simulation and confirmation still call mainnet RPC only when a real ticket is requested.
26. No mainnet transaction was broadcast in this pass. Delegated signing remains BLOCKED. Spot free cash is not shown.

## Operator scope

27. `visibleToOperator` keeps a second operator's wallet row out of the first operator's result. `assertOperatorId` rejects blank ids and ids that contain a colon.
28. Server functions go through `authMiddleware`. With sign-in off and no `DATABASE_URL`, that middleware resolves `dev-user`. Wallet, order, position, policy, fee, billing, notification, and audit queries include that id. Sign-in was not switched on. Live execution remains BLOCKED.
29. Unsigned orders older than 30 minutes are marked FAILED on that operator's tick. That is not a close and not a fill.

## Instruction policy and balanced pilot

30. A crafted legacy transaction whose first instruction is a system transfer is `hard` refused. A transaction whose only instruction is the Jupiter Perps program passes the allowlist. Garbage bytes are a hard refuse. `policy.test.ts`.
31. `balancedLimits(1000)` returns 3x leverage, 6% drawdown, and a $20 daily loss cap. The Auto tab can stage that profile. Saving it does not arm the engine or sign.
32. Paper, mock, and dry-run venue names still throw. No paper book was restored. Live execution remains BLOCKED. The Anchor IDL is not in this repo, so on-chain account decoding is not claimed.




