create extension if not exists pgcrypto;

create table if not exists recovery_intakes (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  debtor_name text not null,
  debtor_country text,
  invoice_amount numeric(14,2) not null,
  currency text not null default 'USD',
  invoice_number text,
  contract_exists boolean not null default true,
  accepted_success_fee boolean not null default false,
  documents_note text,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists partner_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  country text,
  jurisdictions text,
  education text,
  years_experience integer,
  specializations text,
  licenses text,
  documents_note text,
  accepted_terms boolean not null default false,
  approval_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  owner_type text not null check (owner_type in ('recovery_intake', 'partner_application')),
  owner_id uuid not null,
  document_type text not null,
  original_filename text not null,
  storage_bucket text not null,
  storage_path text not null,
  mime_type text,
  file_size_bytes bigint,
  uploaded_by_email text,
  created_at timestamptz not null default now()
);

create index if not exists idx_uploaded_documents_owner
  on uploaded_documents(owner_type, owner_id);
