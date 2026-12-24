import { createClient } from "@/lib/supabase/server";
import { getCategories, getConsumosSummary, getExpensesPage, getPaymentAccounts, getPaymentTypes, getPeople, getTags } from "@/lib/queries";
import { buildFilters, parseFilters } from "@/lib/expense-filters";
import { ExpensesClient } from "@/components/expenses/client";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 15;

export default async function ExpensesPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const supabase = await createClient();
  const filters = parseFilters(searchParams);
  const page = Math.max(1, Number(searchParams.page) || 1);
  const ef = buildFilters(filters);

  const [
    allCategories,
    allPaymentTypes,
    allPeople,
    allTags,
    activeCategories,
    activePaymentTypes,
    activePaymentAccounts,
    activeTags,
    activePeople,
    summaryRows,
    pageResult,
  ] = await Promise.all([
    getCategories(supabase),
    getPaymentTypes(supabase),
    getPeople(supabase),
    getTags(supabase),
    getCategories(supabase, { activeOnly: true }),
    getPaymentTypes(supabase, { activeOnly: true }),
    getPaymentAccounts(supabase, { activeOnly: true }),
    getTags(supabase, { activeOnly: true }),
    getPeople(supabase, { activeOnly: true }),
    getConsumosSummary(supabase, ef),
    getExpensesPage(supabase, { ...ef, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
  ]);

  const totalPages = Math.max(1, Math.ceil(pageResult.total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const sumBy = (pred?: (r: (typeof summaryRows)[number]) => boolean) => summaryRows.reduce((s, r) => s + (!pred || pred(r) ? r.amount : 0), 0);
  const m = new Map<string, number>();
  for (const r of summaryRows) if (r.is_loan && !r.loan_paid && r.loan_person_id) m.set(r.loan_person_id, (m.get(r.loan_person_id) ?? 0) + r.amount);
  const debtors = Array.from(m.entries()).map(([id, total]) => ({ id, total })).sort((a, b) => b.total - a.total);
  const initialSummary = {
    totalMonto: sumBy(),
    gastos: sumBy((r) => !r.is_loan),
    prestado: sumBy((r) => r.is_loan),
    porCobrar: sumBy((r) => r.is_loan && !r.loan_paid),
    cobrado: sumBy((r) => r.is_loan && r.loan_paid),
    debtors,
  };

  return (
    <ExpensesClient
      initialFilters={filters}
      initialPage={safePage}
      initialRows={pageResult.expenses}
      initialTotal={pageResult.total}
      initialSummary={initialSummary}
      allCategories={allCategories}
      allPaymentTypes={allPaymentTypes}
      allPeople={allPeople}
      allTags={allTags}
      activeCategories={activeCategories}
      activePaymentTypes={activePaymentTypes}
      activePaymentAccounts={activePaymentAccounts}
      activeTags={activeTags}
      activePeople={activePeople}
    />
  );
}
