-- Gastos App — Pagos recurrentes (fijos mensuales)
-- Plantillas de pagos fijos (Claude, Spotify, internet, casa...). Cada plantilla
-- define nombre, monto esperado, categoría, medio de pago y un día de vencimiento.
-- Al registrar el pago del mes se crea un gasto normal (public.expenses) ligado
-- vía expenses.recurring_payment_id. El monto es editable al pagar (puede variar).

begin;

create table if not exists public.recurring_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  amount numeric(10, 2) not null default 0 check (amount >= 0),
  category_id uuid not null references public.categories (id) on delete restrict,
  payment_type_id uuid references public.payment_types (id) on delete set null,
  payment_account_id uuid references public.payment_accounts (id) on delete set null,
  due_day smallint check (due_day between 1 and 31),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists recurring_payments_user_idx
  on public.recurring_payments (user_id, active);

-- Enlace del gasto real a su plantilla recurrente (se borra el enlace, no el gasto).
alter table public.expenses
  add column if not exists recurring_payment_id uuid
  references public.recurring_payments (id) on delete set null;
create index if not exists expenses_recurring_idx
  on public.expenses (recurring_payment_id);

alter table public.recurring_payments enable row level security;

create policy "view own recurring_payments" on public.recurring_payments
  for select using (auth.uid() = user_id);
create policy "insert own recurring_payments" on public.recurring_payments
  for insert with check (auth.uid() = user_id);
create policy "update own recurring_payments" on public.recurring_payments
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own recurring_payments" on public.recurring_payments
  for delete using (auth.uid() = user_id);

commit;
