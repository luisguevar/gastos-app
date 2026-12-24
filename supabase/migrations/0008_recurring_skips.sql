-- Gastos App — Omisiones de pagos fijos por mes
-- Permite marcar "este mes no lo pago" para un pago fijo sin borrar la plantilla
-- ni el historial de otros meses. Una fila por (usuario, fijo, mes).

begin;

create table if not exists public.recurring_skips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  recurring_payment_id uuid not null references public.recurring_payments (id) on delete cascade,
  month date not null,
  created_at timestamptz not null default now(),
  unique (user_id, recurring_payment_id, month)
);
create index if not exists recurring_skips_user_month_idx on public.recurring_skips (user_id, month);

alter table public.recurring_skips enable row level security;
create policy "view own recurring_skips"   on public.recurring_skips for select using (auth.uid() = user_id);
create policy "insert own recurring_skips" on public.recurring_skips for insert with check (auth.uid() = user_id);
create policy "delete own recurring_skips" on public.recurring_skips for delete using (auth.uid() = user_id);

commit;
