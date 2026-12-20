-- Mainnet execution, provider plugins, and SOL billing.
-- Paper rows are voided, not replayed. Historical paper tables stay in place.

alter table positions add column if not exists signature text;

update positions
set status = 'void_removed_paper',
    close_reason = 'paper_trading_removed',
    closed_at = coalesce(closed_at, now())
where venue = 'paper' and status = 'open';

create table if not exists provider_plugins (
  id text primary key,
  enabled boolean not null default false,
  status text not null,
  detail text,
  last_ok_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists fee_config (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists billing_ledger (
  id text primary key,
  kind text not null,
  status text not null,
  usd_amount numeric,
  sol_amount numeric,
  sol_usd_rate numeric,
  rate_source text,
  rate_at timestamptz,
  reference text unique,
  signature text,
  detail text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

insert into fee_config (id, payload)
values (
  'desk',
  '{"planName":"Observe","monthlyUsd":0,"tradingFeeBps":0,"automationFeeUsd":0,"treasury":null,"note":"Platform fees are separate from Jupiter, network, and provider fees. Collateral is never debited for platform fees."}'::jsonb
)
on conflict (id) do nothing;

insert into provider_plugins (id, enabled, status, detail)
values
  ('jupiter', true, 'unknown', 'Primary execution venue. No user API key.'),
  ('solana-rpc', true, 'unknown', 'Mainnet confirmation only. Devnet is rejected.'),
  ('coingecko', false, 'disabled', 'Optional. Off until you enable it.'),
  ('gemini', false, 'blocked', 'Credential vault is blocked. No KMS is configured, so keys are not stored.')
on conflict (id) do nothing;
