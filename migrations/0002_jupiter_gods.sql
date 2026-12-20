create table if not exists users (
  id text primary key,
  role text not null default 'operator',
  created_at timestamptz not null default now()
);

create table if not exists wallets (
  id text primary key,
  kind text not null,
  address text not null,
  label text,
  created_at timestamptz not null default now()
);

create table if not exists automation_wallets (
  id text primary key,
  address text,
  status text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists signer_authorizations (
  id text primary key,
  status text not null,
  reason text not null,
  updated_at timestamptz not null default now()
);

create table if not exists strategies (
  id text primary key,
  name text not null,
  summary text not null,
  enabled boolean not null default false
);

create table if not exists strategy_versions (
  strategy_id text not null,
  version text not null,
  created_at timestamptz not null default now(),
  primary key (strategy_id, version)
);

create table if not exists market_snapshots (
  id bigserial primary key,
  asset text not null,
  source text not null,
  price numeric not null,
  price_change_24h numeric,
  high_24h numeric,
  low_24h numeric,
  volume numeric,
  observed_at timestamptz not null default now()
);

create index if not exists market_snapshots_asset_time_idx
  on market_snapshots (asset, observed_at desc);

create table if not exists candles (
  asset text not null,
  interval text not null,
  open_time bigint not null,
  open numeric not null,
  high numeric not null,
  low numeric not null,
  close numeric not null,
  volume numeric not null,
  source text not null,
  primary key (asset, interval, open_time)
);

create table if not exists signals (
  id text primary key,
  asset text not null,
  strategy text not null,
  side text not null,
  confidence numeric not null,
  reason text not null,
  status text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists signal_evaluations (
  id text primary key,
  signal_id text,
  decision text not null,
  reasons jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists risk_profiles (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists automation_policies (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists paper_accounts (
  id text primary key,
  cash_usd numeric not null,
  peak_equity numeric not null,
  updated_at timestamptz not null default now()
);

create table if not exists positions (
  id text primary key,
  venue text not null,
  asset text not null,
  side text not null,
  status text not null,
  leverage numeric not null,
  collateral_usd numeric not null,
  size_usd numeric not null,
  entry_price numeric not null,
  mark_price numeric,
  liquidation_price numeric,
  stop_price numeric,
  target_price numeric,
  strategy text,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  close_reason text,
  realized_pnl numeric,
  fees_usd numeric not null default 0,
  deadline_ms bigint,
  idempotency_key text,
  payload jsonb not null default '{}'::jsonb
);

create table if not exists orders (
  id text primary key,
  position_id text,
  kind text not null,
  status text not null,
  idempotency_key text unique,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists executions (
  id text primary key,
  order_id text,
  venue text not null,
  status text not null,
  signature text,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists trade_history (
  id text primary key,
  position_id text not null,
  asset text not null,
  side text not null,
  strategy text,
  realized_pnl numeric not null,
  fees_usd numeric not null,
  opened_at timestamptz not null,
  closed_at timestamptz not null,
  close_reason text not null
);

create table if not exists automation_jobs (
  id text primary key,
  kind text not null,
  status text not null,
  idempotency_key text unique,
  attempts integer not null default 0,
  payload jsonb not null default '{}'::jsonb,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists automation_events (
  id text primary key,
  kind text not null,
  message text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists provider_health (
  provider text primary key,
  status text not null,
  detail text,
  checked_at timestamptz not null default now()
);

create table if not exists notifications (
  id text primary key,
  level text not null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists audit_logs (
  id text primary key,
  action text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create table if not exists system_metrics (
  id text primary key,
  name text not null,
  value numeric not null,
  recorded_at timestamptz not null default now()
);

create table if not exists equity_points (
  id bigserial primary key,
  equity numeric not null,
  recorded_at timestamptz not null default now()
);

create table if not exists backtest_runs (
  id text primary key,
  asset text not null,
  strategy text not null,
  trades integer not null,
  wins integer not null,
  pnl numeric not null,
  max_drawdown numeric not null,
  source text not null,
  created_at timestamptz not null default now()
);

create table if not exists engine_lock (
  id text primary key,
  owner text not null,
  expires_at timestamptz not null
);

insert into signer_authorizations (id, status, reason)
values (
  'desk',
  'BLOCKED',
  'Live signing is blocked. Jupiter position authority is the owner wallet. No narrowly scoped delegate is configured, and this deployment has no KMS or HSM. Private keys are never created or stored here.'
)
on conflict (id) do nothing;

insert into automation_wallets (id, address, status, reason)
values (
  'desk',
  null,
  'BLOCKED',
  'An automation wallet is not created until a user-authorized external signer exists.'
)
on conflict (id) do nothing;
