create extension if not exists "pgcrypto";

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text,
  industry text,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key,
  company_id uuid references companies(id) on delete set null,
  full_name text,
  email text not null unique,
  role text not null check (role in ('client', 'partner', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists counterparties (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  legal_name text not null,
  email text,
  country text,
  risk_band text default 'low' check (risk_band in ('low', 'moderate', 'high', 'critical')),
  created_at timestamptz not null default now()
);

create table if not exists contracts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  counterparty_id uuid references counterparties(id) on delete set null,
  title text not null,
  jurisdiction text,
  status text not null default 'draft' check (status in ('draft', 'active', 'disputed', 'closed')),
  file_url text,
  protected_flag boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  contract_id uuid references contracts(id) on delete set null,
  counterparty_id uuid references counterparties(id) on delete set null,
  protected_transaction_id text not null unique,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'USD',
  due_date date not null,
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid', 'overdue', 'partial', 'escalated')),
  payment_link text,
  created_at timestamptz not null default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  provider text not null default 'stripe',
  provider_reference text,
  amount numeric(12,2) not null check (amount >= 0),
  status text not null check (status in ('pending', 'paid', 'failed', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists partners (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  firm_name text,
  jurisdictions text[] not null default '{}',
  service_types text[] not null default '{}',
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists escalations (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  stage text not null default 'reminder_1'
    check (stage in ('reminder_1', 'reminder_2', 'final_notice', 'partner_assigned', 'resolved')),
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'resolved', 'closed')),
  triggered_at timestamptz not null default now(),
  assigned_partner_id uuid references partners(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists partner_assignments (
  id uuid primary key default gen_random_uuid(),
  escalation_id uuid not null references escalations(id) on delete cascade,
  partner_id uuid not null references partners(id) on delete cascade,
  status text not null default 'assigned'
    check (status in ('assigned', 'accepted', 'declined', 'completed')),
  notes text,
  assigned_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists risk_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  counterparty_id uuid references counterparties(id) on delete set null,
  invoice_id uuid references invoices(id) on delete set null,
  event_type text not null,
  severity integer not null check (severity between 1 and 100),
  details text,
  created_at timestamptz not null default now()
);

create table if not exists risk_scores (
  id uuid primary key default gen_random_uuid(),
  counterparty_id uuid not null unique references counterparties(id) on delete cascade,
  score integer not null check (score between 0 and 100),
  risk_band text not null check (risk_band in ('low', 'moderate', 'high', 'critical')),
  rationale text not null,
  updated_at timestamptz not null default now()
);

alter table escalations
  add column if not exists reminder_count integer not null default 0,
  add column if not exists next_action_at timestamptz,
  add column if not exists resolution_notes text;

alter table partners
  add column if not exists jurisdictions_text text,
  add column if not exists service_types_text text;

create table if not exists user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_sessions_token_hash on user_sessions(token_hash);
create index if not exists idx_escalations_invoice_id on escalations(invoice_id);
create index if not exists idx_invoices_company_id on invoices(company_id);
create index if not exists idx_contracts_company_id on contracts(company_id);
create index if not exists idx_counterparties_company_id on counterparties(company_id);
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references users(id) on delete set null,
  actor_role text,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique(company_id, user_id)
);

create index if not exists idx_audit_logs_actor_user_id on audit_logs(actor_user_id);
create index if not exists idx_audit_logs_entity_type on audit_logs(entity_type);
create index if not exists idx_company_members_company_id on company_members(company_id);
create index if not exists idx_company_members_user_id on company_members(user_id);
);

create table if not exists contract_templates (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  name text not null,
  jurisdiction text,
  template_body text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists refresh_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

alter table partner_assignments
  add column if not exists accepted_at timestamptz,
  add column if not exists completed_at timestamptz,
  add column if not exists sla_due_at timestamptz;

create index if not exists idx_contract_templates_company_id on contract_templates(company_id);
create index if not exists idx_refresh_tokens_user_id on refresh_tokens(user_id);
create index if not exists idx_refresh_tokens_token_hash on refresh_tokens(token_hash);
);

create table if not exists failed_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null,
  payload jsonb not null,
  error_message text,
  retry_count integer not null default 0,
  max_retries integer not null default 5,
  next_retry_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'dead')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_failed_jobs_status on failed_jobs(status);
create index if not exists idx_failed_jobs_next_retry_at on failed_jobs(next_retry_at);
);

create table if not exists partner_metrics (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null unique references partners(id) on delete cascade,
  assignments_total integer not null default 0,
  accepted_total integer not null default 0,
  completed_total integer not null default 0,
  declined_total integer not null default 0,
  sla_breaches_total integer not null default 0,
  average_acceptance_hours numeric(10,2) not null default 0,
  score numeric(10,2) not null default 50,
  updated_at timestamptz not null default now()
);

create table if not exists idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  route text not null,
  request_hash text not null,
  response_status integer,
  response_body jsonb,
  created_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processed boolean not null default false,
  processing_attempts integer not null default 0,
  last_error text,
  next_retry_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(provider, event_id)
);

create table if not exists signature_requests (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references contracts(id) on delete cascade,
  signer_name text not null,
  signer_email text not null,
  signer_role text,
  status text not null default 'pending' check (status in ('pending', 'sent', 'signed', 'declined', 'expired')),
  signing_token_hash text not null unique,
  signed_at timestamptz,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists partner_score_history (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references partners(id) on delete cascade,
  score numeric(10,2) not null,
  assignments_total integer not null,
  accepted_total integer not null,
  completed_total integer not null,
  declined_total integer not null,
  sla_breaches_total integer not null,
  average_acceptance_hours numeric(10,2) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_idempotency_keys_key on idempotency_keys(key);
create index if not exists idx_webhook_events_provider_processed on webhook_events(provider, processed);
create index if not exists idx_webhook_events_next_retry_at on webhook_events(next_retry_at);
create index if not exists idx_signature_requests_contract_id on signature_requests(contract_id);
create index if not exists idx_partner_score_history_partner_id on partner_score_history(partner_id);
);

alter table companies enable row level security;
alter table users enable row level security;
alter table counterparties enable row level security;
alter table contracts enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;
alter table escalations enable row level security;
alter table notifications enable row level security;
alter table company_members enable row level security;
alter table contract_templates enable row level security;
alter table signature_requests enable row level security;

create policy "users can read own user row"
on users
for select
using (auth.uid()::text = id::text);

create policy "company members can read own company"
on companies
for select
using (
  exists (
    select 1 from company_members cm
    where cm.company_id = companies.id
      and cm.user_id::text = auth.uid()::text
  )
);

create policy "company members can read counterparties"
on counterparties
for select
using (
  exists (
    select 1 from company_members cm
    where cm.company_id = counterparties.company_id
      and cm.user_id::text = auth.uid()::text
  )
);

create policy "company members can read contracts"
on contracts
for select
using (
  exists (
    select 1 from company_members cm
    where cm.company_id = contracts.company_id
      and cm.user_id::text = auth.uid()::text
  )
);

create policy "company members can read invoices"
on invoices
for select
using (
  exists (
    select 1 from company_members cm
    where cm.company_id = invoices.company_id
      and cm.user_id::text = auth.uid()::text
  )
);

create policy "company members can read notifications"
on notifications
for select
using (
  user_id::text = auth.uid()::text
);

create policy "company members can read templates"
on contract_templates
for select
using (
  is_system = true OR exists (
    select 1 from company_members cm
    where cm.company_id = contract_templates.company_id
      and cm.user_id::text = auth.uid()::text
  )
);

create table if not exists cron_locks (
  job_name text primary key,
  locked_until timestamptz not null,
  locked_by text,
  updated_at timestamptz not null default now()
);

create table if not exists worker_heartbeats (
  worker_name text primary key,
  status text not null default 'healthy' check (status in ('healthy', 'degraded', 'stopped')),
  last_heartbeat_at timestamptz not null default now(),
  metadata jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_failed_jobs_status_retry on failed_jobs(status, next_retry_at);
create index if not exists idx_webhook_events_processed_retry on webhook_events(processed, next_retry_at);
