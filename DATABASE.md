# Database

Schema is `migrations/0002_jupiter_gods.sql` plus `migrations/0003_mainnet_execution.sql`. Preview uses embedded Postgres. Deploy uses `DATABASE_URL` when it is set.

`0003` adds `provider_plugins`, `fee_config`, and `billing_ledger`. It voids open `venue = 'paper'` positions. It does not drop `paper_accounts`. Those rows are no longer read as capital or as a book.

Live positions are `positions.venue = 'mainnet'` and are rewritten from `GET /v2/positions` for the watch address. Authorized capital lives in `automation_policies.payload.maxTradingCapitalUsd`.

`trade_history` counts toward realized P&L only when `close_reason` starts with `reconciled:`. Older paper closes stay in the table and are ignored by the desk.

`orders.status` is the execution chain: `BLOCKED`, `REJECTED`, `AWAITING_SIGNATURE`, `SUBMITTED`, `CONFIRMED_UNRECONCILED`, `EXECUTED`, `FAILED`. A row is not a position.

Provider secrets are not stored. Gemini has no credential column.
