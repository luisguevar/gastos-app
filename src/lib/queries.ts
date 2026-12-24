import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, PaymentAccount, PaymentType, Person, Tag, ExpenseRow, PendingImport } from "@/lib/types";
import type { Currency } from "@/lib/money";

type Options = { activeOnly?: boolean };

async function getCatalog(
  supabase: SupabaseClient,
  table: "categories" | "tags" | "payment_types" | "payment_accounts" | "people",
  { activeOnly = false }: Options = {}
) {
  let query = supabase
    .from(table)
    .select("id,name,activa")
    .order("created_at", { ascending: true });
  if (activeOnly) query = query.eq("activa", true);
  const { data } = await query;
  return (data ?? []) as Category[];
}

export async function getCategories(
  supabase: SupabaseClient,
  { activeOnly = false }: Options = {}
): Promise<Category[]> {
  let query = supabase
    .from("categories")
    .select("id,name,activa,icon")
    .order("created_at", { ascending: true });
  if (activeOnly) query = query.eq("activa", true);
  const { data } = await query;
  return (data ?? []) as Category[];
}

export function getTags(supabase: SupabaseClient, opts?: Options) {
  return getCatalog(supabase, "tags", opts) as Promise<Tag[]>;
}

export function getPaymentTypes(supabase: SupabaseClient, opts?: Options) {
  return getCatalog(supabase, "payment_types", opts) as Promise<PaymentType[]>;
}

export function getPeople(supabase: SupabaseClient, opts?: Options) {
  return getCatalog(supabase, "people", opts) as Promise<Person[]>;
}

export async function getPaymentAccounts(
  supabase: SupabaseClient,
  { activeOnly = false }: Options = {}
): Promise<PaymentAccount[]> {
  let query = supabase
    .from("payment_accounts")
    .select("id,name,activa,payment_type_id,last4")
    .order("created_at", { ascending: true });
  if (activeOnly) query = query.eq("activa", true);
  const { data } = await query;
  return (data ?? []) as PaymentAccount[];
}

const EXPENSE_SELECT = `
  id,
  amount,
  currency,
  original_amount,
  exchange_rate,
  description,
  expense_date,
  is_loan,
  loan_paid,
  loan_paid_date,
  category:categories(id,name,icon),
  payment_type:payment_types(id,name),
  payment_account:payment_accounts(id,name),
  loan_person:people(id,name),
  expense_tags(tags(id,name))
`;

type RawExpenseRow = {
  id: string;
  amount: number;
  currency: Currency;
  original_amount: number | null;
  exchange_rate: number | null;
  description: string | null;
  expense_date: string;
  is_loan: boolean;
  loan_paid: boolean;
  loan_paid_date: string | null;
  category: { id: string; name: string; icon: string | null } | null;
  payment_type: { id: string; name: string } | null;
  payment_account: { id: string; name: string } | null;
  loan_person: { id: string; name: string } | null;
  expense_tags: { tags: { id: string; name: string } | null }[] | null;
};

function mapExpenseRow(raw: RawExpenseRow): ExpenseRow {
  return {
    id: raw.id,
    amount: Number(raw.amount),
    currency: raw.currency,
    original_amount: raw.original_amount === null ? null : Number(raw.original_amount),
    exchange_rate: raw.exchange_rate === null ? null : Number(raw.exchange_rate),
    description: raw.description,
    expense_date: raw.expense_date,
    category_id: raw.category?.id ?? "",
    category_name: raw.category?.name ?? "Sin categoría",
    category_icon: raw.category?.icon ?? null,
    payment_type_id: raw.payment_type?.id ?? "",
    payment_type_name: raw.payment_type?.name ?? "Sin tipo",
    payment_account_id: raw.payment_account?.id ?? null,
    payment_account_name: raw.payment_account?.name ?? null,
    tags: (raw.expense_tags ?? [])
      .map((et) => et.tags)
      .filter((t): t is { id: string; name: string } => t !== null),
    is_loan: raw.is_loan,
    loan_person_id: raw.loan_person?.id ?? null,
    loan_person_name: raw.loan_person?.name ?? null,
    loan_paid: raw.loan_paid,
    loan_paid_date: raw.loan_paid_date,
  };
}

export type ExpenseFilters = {
  dateFrom?: string;
  dateTo?: string;
  categoryId?: string;
  paymentTypeId?: string;
  tagId?: string;
  tagIds?: string[];
  tagMode?: "any" | "all";
  search?: string;
  limit?: number;
  // Préstamos: isLoan=false -> solo gastos; true -> solo préstamos; undefined -> ambos.
  isLoan?: boolean;
  personId?: string;
  paid?: boolean;
};

/** Resuelve los expense_ids para un conjunto de etiquetas. mode "any" = con
 * alguna (unión); "all" = con todas (intersección). Devuelve null si no hay
 * filtro de etiquetas. */
async function resolveExpenseIdsForTags(
  supabase: SupabaseClient,
  filters: ExpenseFilters
): Promise<string[] | null> {
  const ids =
    filters.tagIds && filters.tagIds.length > 0
      ? filters.tagIds
      : filters.tagId
        ? [filters.tagId]
        : [];
  if (ids.length === 0) return null;

  const { data } = await supabase
    .from("expense_tags")
    .select("expense_id,tag_id")
    .in("tag_id", ids);
  const rows = (data ?? []) as { expense_id: string; tag_id: string }[];

  if (filters.tagMode === "all" && ids.length > 1) {
    const perExpense = new Map<string, Set<string>>();
    for (const r of rows) {
      let set = perExpense.get(r.expense_id);
      if (!set) {
        set = new Set();
        perExpense.set(r.expense_id, set);
      }
      set.add(r.tag_id);
    }
    const out: string[] = [];
    perExpense.forEach((set, eid) => {
      if (set.size >= ids.length) out.push(eid);
    });
    return out;
  }
  return Array.from(new Set(rows.map((r) => r.expense_id)));
}

function applyCommonFilters<T>(query: T, filters: ExpenseFilters): T {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let q = query as any;
  if (filters.dateFrom) q = q.gte("expense_date", filters.dateFrom);
  if (filters.dateTo) q = q.lte("expense_date", filters.dateTo);
  if (filters.categoryId) q = q.eq("category_id", filters.categoryId);
  if (filters.paymentTypeId) q = q.eq("payment_type_id", filters.paymentTypeId);
  if (filters.search) q = q.ilike("description", `%${filters.search}%`);
  if (filters.isLoan !== undefined) q = q.eq("is_loan", filters.isLoan);
  if (filters.personId) q = q.eq("loan_person_id", filters.personId);
  if (filters.paid !== undefined) q = q.eq("loan_paid", filters.paid);
  return q as T;
}

export async function getExpenses(
  supabase: SupabaseClient,
  filters: ExpenseFilters = {}
): Promise<ExpenseRow[]> {
  const expenseIdFilter = await resolveExpenseIdsForTags(supabase, filters);
  if (expenseIdFilter !== null && expenseIdFilter.length === 0) return [];

  let query = supabase
    .from("expenses")
    .select(EXPENSE_SELECT)
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false });

  query = applyCommonFilters(query, filters);
  if (expenseIdFilter) query = query.in("id", expenseIdFilter);
  if (filters.limit) query = query.limit(filters.limit);

  const { data } = await query;
  return ((data ?? []) as unknown as RawExpenseRow[]).map(mapExpenseRow);
}

export async function getExpensesPage(
  supabase: SupabaseClient,
  filters: ExpenseFilters & { limit: number; offset: number }
): Promise<{ expenses: ExpenseRow[]; total: number }> {
  const expenseIdFilter = await resolveExpenseIdsForTags(supabase, filters);
  if (expenseIdFilter !== null && expenseIdFilter.length === 0) return { expenses: [], total: 0 };

  let query = supabase
    .from("expenses")
    .select(EXPENSE_SELECT, { count: "exact" })
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false });

  query = applyCommonFilters(query, filters);
  if (expenseIdFilter) query = query.in("id", expenseIdFilter);
  query = query.range(filters.offset, filters.offset + filters.limit - 1);

  const { data, count } = await query;
  const expenses = ((data ?? []) as unknown as RawExpenseRow[]).map(mapExpenseRow);
  return { expenses, total: count ?? expenses.length };
}

// Resumen liviano para los indicadores de Consumos: trae solo las columnas
// necesarias para sumar (no los joins), sobre TODO el conjunto filtrado.
// Así la tabla puede paginar en servidor sin renunciar a los totales.
export type ConsumosSummaryRow = {
  amount: number;
  is_loan: boolean;
  loan_paid: boolean;
  loan_person_id: string | null;
};

export async function getConsumosSummary(
  supabase: SupabaseClient,
  filters: ExpenseFilters = {}
): Promise<ConsumosSummaryRow[]> {
  const expenseIdFilter = await resolveExpenseIdsForTags(supabase, filters);
  if (expenseIdFilter !== null && expenseIdFilter.length === 0) return [];
  let query = supabase.from("expenses").select("amount,is_loan,loan_paid,loan_person_id");
  query = applyCommonFilters(query, filters);
  if (expenseIdFilter) query = query.in("id", expenseIdFilter);
  const { data } = await query;
  return (
    (data ?? []) as {
      amount: number;
      is_loan: boolean;
      loan_paid: boolean;
      loan_person_id: string | null;
    }[]
  ).map((r) => ({
    amount: Number(r.amount),
    is_loan: r.is_loan,
    loan_paid: r.loan_paid,
    loan_person_id: r.loan_person_id,
  }));
}

// ===== Presupuestos =====

export type BudgetResolved = {
  total: number;
  percents: Map<string, number>; // category_id -> percent (default overlaid con override del mes)
  usingMonthTotal: boolean;
  overridden: boolean; // el mes tiene algún override (total o %)
};

export async function getDefaultBudget(
  supabase: SupabaseClient
): Promise<{ total: number; percents: Map<string, number> }> {
  const [totalRes, pctRes] = await Promise.all([
    supabase.from("budget_totals").select("amount").is("month", null).maybeSingle(),
    supabase.from("budget_percents").select("category_id,percent").is("month", null),
  ]);
  const total = totalRes.data ? Number(totalRes.data.amount) : 0;
  const percents = new Map<string, number>(
    ((pctRes.data ?? []) as { category_id: string; percent: number }[]).map((r) => [
      r.category_id,
      Number(r.percent),
    ])
  );
  return { total, percents };
}

export async function getMonthBudget(
  supabase: SupabaseClient,
  month: string
): Promise<BudgetResolved> {
  const [def, monthTotalRes, monthPctRes] = await Promise.all([
    getDefaultBudget(supabase),
    supabase.from("budget_totals").select("amount").eq("month", month).maybeSingle(),
    supabase.from("budget_percents").select("category_id,percent").eq("month", month),
  ]);
  const monthTotal = monthTotalRes.data ? Number(monthTotalRes.data.amount) : null;
  const monthPct = new Map<string, number>(
    ((monthPctRes.data ?? []) as { category_id: string; percent: number }[]).map((r) => [
      r.category_id,
      Number(r.percent),
    ])
  );
  const percents = new Map(Array.from(def.percents));
  monthPct.forEach((v, k) => percents.set(k, v));
  return {
    total: monthTotal ?? def.total,
    percents,
    usingMonthTotal: monthTotal !== null,
    overridden: monthTotal !== null || monthPct.size > 0,
  };
}

/** Gasto personal por categoría en un rango (map category_id -> monto). */
export async function getCategorySpend(
  supabase: SupabaseClient,
  dateFrom: string,
  dateTo: string
): Promise<Map<string, number>> {
  const { data } = await supabase
    .from("expenses")
    .select("category_id,amount")
    .eq("is_loan", false)
    .gte("expense_date", dateFrom)
    .lte("expense_date", dateTo);
  const m = new Map<string, number>();
  for (const r of (data ?? []) as { category_id: string; amount: number }[]) {
    m.set(r.category_id, (m.get(r.category_id) ?? 0) + Number(r.amount));
  }
  return m;
}


export type RecurringPayment = {
  id: string;
  name: string;
  amount: number;
  dueDay: number | null;
  active: boolean;
  categoryId: string;
  categoryName: string;
  categoryIcon: string | null;
  paymentTypeId: string | null;
  paymentTypeName: string | null;
  paymentAccountId: string | null;
  paymentAccountName: string | null;
  startMonth: string;
  paid: { expenseId: string; amount: number; date: string } | null;
  skipped: boolean;
};

export async function getRecurringPayments(
  supabase: SupabaseClient,
  monthFrom: string,
  monthTo: string
): Promise<RecurringPayment[]> {
  // Un fijo solo aplica desde su mes de inicio hacia adelante.
  const { data } = await supabase
    .from("recurring_payments")
    .select(
      "id,name,amount,due_day,active,start_month,category_id,payment_type_id,payment_account_id,category:categories(name,icon),payment_type:payment_types(name),payment_account:payment_accounts(name)"
    )
    .eq("active", true)
    .lte("start_month", monthFrom)
    .order("due_day", { ascending: true, nullsFirst: false })
    .order("name", { ascending: true });

  type Raw = {
    id: string;
    name: string;
    amount: number;
    due_day: number | null;
    active: boolean;
    start_month: string | null;
    category_id: string;
    payment_type_id: string | null;
    payment_account_id: string | null;
    category: { name: string; icon: string | null } | null;
    payment_type: { name: string } | null;
    payment_account: { name: string } | null;
  };

  const list = ((data ?? []) as unknown as Raw[]).map((r) => ({
    id: r.id,
    name: r.name,
    amount: Number(r.amount),
    dueDay: r.due_day,
    active: r.active,
    startMonth: r.start_month ?? monthFrom,
    categoryId: r.category_id,
    categoryName: r.category?.name ?? "—",
    categoryIcon: r.category?.icon ?? null,
    paymentTypeId: r.payment_type_id,
    paymentTypeName: r.payment_type?.name ?? null,
    paymentAccountId: r.payment_account_id,
    paymentAccountName: r.payment_account?.name ?? null,
  }));

  const ids = list.map((r) => r.id);
  const paidMap = new Map<string, { expenseId: string; amount: number; date: string }>();
  if (ids.length > 0) {
    const { data: paidRows } = await supabase
      .from("expenses")
      .select("id,amount,expense_date,recurring_payment_id")
      .in("recurring_payment_id", ids)
      .gte("expense_date", monthFrom)
      .lte("expense_date", monthTo)
      .order("expense_date", { ascending: false });
    for (const e of (paidRows ?? []) as { id: string; amount: number; expense_date: string; recurring_payment_id: string }[]) {
      if (!paidMap.has(e.recurring_payment_id)) {
        paidMap.set(e.recurring_payment_id, { expenseId: e.id, amount: Number(e.amount), date: e.expense_date });
      }
    }
  }

  const skipSet = new Set<string>();
  if (ids.length > 0) {
    const { data: skipRows } = await supabase
      .from("recurring_skips")
      .select("recurring_payment_id")
      .eq("month", monthFrom)
      .in("recurring_payment_id", ids);
    for (const sRow of (skipRows ?? []) as { recurring_payment_id: string }[]) {
      skipSet.add(sRow.recurring_payment_id);
    }
  }

  return list.map((r) => ({ ...r, paid: paidMap.get(r.id) ?? null, skipped: skipSet.has(r.id) }));
}


export async function getPendingImportsCount(supabase: SupabaseClient): Promise<number> {
  const { count } = await supabase
    .from("email_imports")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");
  return count ?? 0;
}

function shiftDay(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function getPendingImports(supabase: SupabaseClient): Promise<PendingImport[]> {
  const { data } = await supabase
    .from("email_imports")
    .select(
      "id,kind,title,currency,amount,exchange_rate,occurred_on,occurred_time,card_last4,category_id,payment_type_id,payment_account_id,recurring_payment_id,needs_review,recurring:recurring_payments(name)"
    )
    .eq("status", "pending")
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  type Raw = Omit<PendingImport, "recurring_name" | "recurring_paid" | "duplicate_of"> & {
    recurring: { name: string } | null;
  };
  const rows = (data ?? []) as unknown as Raw[];
  if (rows.length === 0) return [];

  const dates = rows.map((r) => r.occurred_on).sort();
  const first = dates[0];
  const last = dates[dates.length - 1];
  const { data: near } = await supabase
    .from("expenses")
    .select("amount,original_amount,currency,description,expense_date,recurring_payment_id")
    .gte("expense_date", shiftDay(`${first.slice(0, 7)}-01`, -1))
    .lte("expense_date", shiftDay(last, 31));
  const existing = (near ?? []) as {
    amount: number;
    original_amount: number | null;
    currency: Currency;
    description: string | null;
    expense_date: string;
    recurring_payment_id: string | null;
  }[];

  const isNear = (a: string, b: string) => a >= shiftDay(b, -1) && a <= shiftDay(b, 1);

  return rows.map(({ recurring, ...r }, i) => {
    const amount = r.amount === null ? null : Number(r.amount);
    const match =
      amount === null
        ? undefined
        : existing.find(
            (e) =>
              e.currency === r.currency &&
              Number(e.currency === "USD" ? e.original_amount : e.amount) === amount &&
              isNear(e.expense_date, r.occurred_on)
          );
    const twin =
      amount === null
        ? undefined
        : rows.find(
            (o, j) =>
              j !== i && o.currency === r.currency && Number(o.amount) === amount && isNear(o.occurred_on, r.occurred_on)
          );
    return {
      ...r,
      amount,
      exchange_rate: r.exchange_rate === null ? null : Number(r.exchange_rate),
      recurring_name: recurring?.name ?? null,
      recurring_paid:
        r.recurring_payment_id !== null &&
        existing.some(
          (e) =>
            e.recurring_payment_id === r.recurring_payment_id &&
            e.expense_date.slice(0, 7) === r.occurred_on.slice(0, 7)
        ),
      duplicate_of: match ? match.description || "un gasto registrado" : twin ? `${twin.title} (otro correo)` : null,
    };
  });
}
