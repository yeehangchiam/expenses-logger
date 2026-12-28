create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  amount numeric(12, 2) not null,
  currency varchar(3) not null default 'MYR',
  source text,
  category text,
  raw_text text,
  status varchar(20) not null default 'logged',
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Ensure the pre-existing expenses table has every column the entity maps
alter table expenses add column if not exists currency varchar(3) not null default 'MYR';
alter table expenses add column if not exists status varchar(20) not null default 'logged';
alter table expenses add column if not exists created_at timestamptz not null default now();

create index if not exists idx_expenses_occurred_at on expenses (occurred_at desc);
create index if not exists idx_expenses_amount_occurred_at on expenses (amount, occurred_at desc);

create table if not exists incomes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  amount numeric(12, 2) not null,
  source text not null,
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_incomes_occurred_on on incomes (occurred_on desc);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount numeric(12, 2) not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_created_at on subscriptions (created_at desc);

create table if not exists pending_items (
  id uuid primary key default gen_random_uuid(),
  amount numeric(12, 2) not null default 0,
  source text,
  raw_text text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_pending_items_occurred_at on pending_items (occurred_at desc);
