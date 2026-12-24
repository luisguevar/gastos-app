"use server";

import { createClient } from "@/lib/supabase/server";
import { getCategories, getCategorySpend, getMonthBudget } from "@/lib/queries";

export type BudgetMonthRow = { id: string; name: string; icon: string | null; spent: number; budget: number };
export type BudgetMonthData = {
  month: string;
  total: number;
  spent: number;
  pctUsed: number;
  rows: BudgetMonthRow[];
};

function monthEndOf(month: string): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)); // 1-12
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month.slice(0, 7)}-${String(last).padStart(2, "0")}`;
}

export async function loadBudgetMonth(month: string): Promise<BudgetMonthData> {
  const supabase = await createClient();
  const from = `${month.slice(0, 7)}-01`;
  const to = monthEndOf(month);

  const [budget, spend, categories] = await Promise.all([
    getMonthBudget(supabase, from),
    getCategorySpend(supabase, from, to),
    getCategories(supabase, { activeOnly: true }),
  ]);

  const spent = Array.from(spend.values()).reduce((s, v) => s + v, 0);
  const total = budget.total;
  const pctUsed = total > 0 ? Math.min(999, Math.round((spent / total) * 100)) : 0;

  const rows: BudgetMonthRow[] = categories
    .map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      spent: spend.get(c.id) ?? 0,
      budget: ((budget.percents.get(c.id) ?? 0) / 100) * budget.total,
    }))
    .filter((r) => r.budget > 0)
    .sort((a, b) => b.spent / Math.max(1, b.budget) - a.spent / Math.max(1, a.budget));

  return { month: from, total, spent, pctUsed, rows };
}
