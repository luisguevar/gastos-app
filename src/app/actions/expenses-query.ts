"use server";

import { createClient } from "@/lib/supabase/server";
import { getConsumosSummary, getExpensesPage } from "@/lib/queries";
import { buildFilters, type ConsumosFilterValues } from "@/lib/expense-filters";
import type { ExpenseRow } from "@/lib/types";
import type { ExpenseFilters } from "@/lib/queries";

const PAGE_SIZE = 15;

export async function queryExpensesList(
  filters: ExpenseFilters,
  page: number,
  pageSize: number
): Promise<{ rows: ExpenseRow[]; total: number }> {
  const supabase = await createClient();
  const res = await getExpensesPage(supabase, { ...filters, limit: pageSize, offset: (Math.max(1, page) - 1) * pageSize });
  return { rows: res.expenses, total: res.total };
}

export async function queryPage(values: ConsumosFilterValues, page: number): Promise<{ rows: ExpenseRow[]; total: number }> {
  const supabase = await createClient();
  const filters = buildFilters(values);
  const res = await getExpensesPage(supabase, { ...filters, limit: PAGE_SIZE, offset: (Math.max(1, page) - 1) * PAGE_SIZE });
  return { rows: res.expenses, total: res.total };
}

export type ExpensesSummary = {
  totalMonto: number;
  gastos: number;
  prestado: number;
  porCobrar: number;
  cobrado: number;
  debtors: { id: string; total: number }[];
};

export async function querySummary(values: ConsumosFilterValues): Promise<ExpensesSummary> {
  const supabase = await createClient();
  const filters = buildFilters(values);
  const summary = await getConsumosSummary(supabase, filters);
  const sumBy = (pred?: (r: (typeof summary)[number]) => boolean) =>
    summary.reduce((s, r) => s + (!pred || pred(r) ? r.amount : 0), 0);
  const m = new Map<string, number>();
  for (const r of summary) if (r.is_loan && !r.loan_paid && r.loan_person_id) m.set(r.loan_person_id, (m.get(r.loan_person_id) ?? 0) + r.amount);
  const debtors = Array.from(m.entries()).map(([id, total]) => ({ id, total })).sort((a, b) => b.total - a.total);
  return {
    totalMonto: sumBy(),
    gastos: sumBy((r) => !r.is_loan),
    prestado: sumBy((r) => r.is_loan),
    porCobrar: sumBy((r) => r.is_loan && !r.loan_paid),
    cobrado: sumBy((r) => r.is_loan && r.loan_paid),
    debtors,
  };
}
