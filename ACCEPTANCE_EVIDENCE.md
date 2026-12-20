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
