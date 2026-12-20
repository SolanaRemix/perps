# Database

Schema: `migrations/0002_jupiter_gods.sql`.

Applied to embedded Postgres in preview and to Neon when the app is deployed with a database.

Tables from the product list are present: users, wallets, automation_wallets, signer_authorizations, strategies, strategy_versions, market_snapshots, signals, signal_evaluations, positions, orders, executions, trade_history, risk_profiles, automation_policies, automation_jobs, automation_events, provider_health, notifications, audit_logs, system_metrics, backtest_runs.

Also: `candles`, `paper_accounts`, `equity_points`, `engine_lock`.

`users` is empty. This build is one desk (`id = 'desk'`), not multi-tenant auth.

`signer_authorizations.status` is seeded `BLOCKED`.

Paper cash and open positions are the financial source of truth. The browser is not.
