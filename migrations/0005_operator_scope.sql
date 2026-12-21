-- Bind existing single-operator rows to the auth-off operator. Does not delete rows.
-- Sign-in stays off until a session is verified. New sessions use their own id.

update automation_policies set id = 'dev-user' where id = 'desk'
  and not exists (select 1 from automation_policies where id = 'dev-user');
update risk_profiles set id = 'dev-user' where id = 'desk'
  and not exists (select 1 from risk_profiles where id = 'dev-user');
update fee_config set id = 'dev-user' where id = 'desk'
  and not exists (select 1 from fee_config where id = 'dev-user');

alter table wallets add column if not exists operator_id text not null default 'dev-user';
alter table wallets drop constraint if exists wallets_pkey;
alter table wallets add primary key (operator_id, id);

alter table positions add column if not exists operator_id text not null default 'dev-user';
alter table orders add column if not exists operator_id text not null default 'dev-user';
alter table trade_history add column if not exists operator_id text not null default 'dev-user';
alter table notifications add column if not exists operator_id text not null default 'dev-user';
alter table audit_logs add column if not exists operator_id text not null default 'dev-user';
alter table billing_ledger add column if not exists operator_id text not null default 'dev-user';
alter table reconciliation_runs add column if not exists operator_id text not null default 'dev-user';

create index if not exists positions_operator_idx on positions (operator_id, status);
create index if not exists orders_operator_idx on orders (operator_id, created_at);
create index if not exists billing_operator_idx on billing_ledger (operator_id, created_at);
