begin;

alter table public.expenses
  add column if not exists currency text not null default 'PEN',
  add column if not exists original_amount numeric(10, 2),
  add column if not exists exchange_rate numeric(8, 4);

alter table public.expenses drop constraint if exists expenses_currency_check;
alter table public.expenses add constraint expenses_currency_check check (
  (currency = 'PEN' and original_amount is null and exchange_rate is null)
  or (
    currency = 'USD'
    and original_amount is not null and original_amount > 0
    and exchange_rate is not null and exchange_rate > 0
  )
);

alter table public.payment_accounts
  add column if not exists last4 text check (last4 ~ '^[0-9]{4}$');

create table if not exists public.email_imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  message_id text not null,
  sender text not null,
  status text not null default 'pending'
    check (status in ('pending', 'saved', 'dismissed', 'ignored')),
  kind text not null default 'other',
  title text not null default '',
  merchant_key text not null default '',
  currency text not null default 'PEN' check (currency in ('PEN', 'USD')),
  amount numeric(10, 2) check (amount > 0),
  exchange_rate numeric(8, 4) check (exchange_rate > 0),
  occurred_on date not null,
  occurred_time text,
  operation_number text,
  card_last4 text,
  category_id uuid references public.categories (id) on delete set null,
  payment_type_id uuid references public.payment_types (id) on delete set null,
  payment_account_id uuid references public.payment_accounts (id) on delete set null,
  recurring_payment_id uuid references public.recurring_payments (id) on delete set null,
  expense_id uuid references public.expenses (id) on delete set null,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, message_id)
);
create index if not exists email_imports_user_status_idx
  on public.email_imports (user_id, status, occurred_on desc);
create index if not exists email_imports_merchant_idx
  on public.email_imports (user_id, merchant_key);

alter table public.email_imports enable row level security;

create policy "view own email_imports" on public.email_imports
  for select using (auth.uid() = user_id);
create policy "insert own email_imports" on public.email_imports
  for insert with check (auth.uid() = user_id);
create policy "update own email_imports" on public.email_imports
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own email_imports" on public.email_imports
  for delete using (auth.uid() = user_id);

commit;
