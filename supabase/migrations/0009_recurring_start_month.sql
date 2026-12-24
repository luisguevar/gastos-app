-- Gastos App — Mes de inicio de pagos fijos
-- Define desde qué mes aplica cada pago fijo (para poder registrar meses
-- anteriores a su creación). Backfill de existentes = mes de creación.

begin;

alter table public.recurring_payments add column if not exists start_month date;

update public.recurring_payments
  set start_month = date_trunc('month', (created_at at time zone 'utc'))::date
  where start_month is null;

alter table public.recurring_payments
  alter column start_month set default (date_trunc('month', (now() at time zone 'utc'))::date);

commit;
