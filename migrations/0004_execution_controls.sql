-- Execution controls. Does not restore paper trading and does not store keys.

insert into signer_authorizations (id, status, reason)
values (
  'desk',
  'BLOCKED',
  'No KMS, HSM, or MPC signer is configured. Public watch only. Signing stays blocked.'
)
on conflict (id) do update set status = 'BLOCKED', reason = excluded.reason, updated_at = now();

create table if not exists reconciliation_runs (
  id text primary key,
  matched integer not null,
  closed_local integer not null,
  remote_only integer not null,
  detail text not null,
  created_at timestamptz not null default now()
);
