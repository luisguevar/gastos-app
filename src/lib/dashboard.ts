import { createClient } from "@/lib/supabase/server";
import { getCategories, getExpenses, getExpensesPage, getMonthBudget, getPendingImportsCount, getRecurringPayments } from "@/lib/queries";
import {
  currentYearInLima,
  dayOfMonth,
  daysAgoInLima,
  monthEnd,
  monthStart,
  todayInLima,
  yesterdayInLima,
} from "@/lib/date";
import type { ExpenseRow } from "@/lib/types";
import {
  PAGE_SIZE,
  type Tipo,
  type DonaItem,
  type BudgetRow,
  type Debtor,
  type DashboardParams,
  type DashboardData,
  type ModalData,
} from "./dashboard-types";

const CAT_COLORS = ["#2f6bff", "#19b6d8", "#6b73ff", "#9a6bff", "#2dd4bf", "#9fb0cc"];
const MES_LARGO = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const MES_CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

const RANGOS = ["hoy", "ayer", "7d", "mes", "mespasado", "anio"] as const;
type Rango = (typeof RANGOS)[number];
const RANGO_LABEL: Record<Rango, string> = {
  hoy: "Hoy",
  ayer: "Ayer",
  "7d": "Últimos 7 días",
  mes: "Este mes",
  mespasado: "Mes pasado",
  anio: "Este año",
};

function sum(rows: ExpenseRow[], pred?: (e: ExpenseRow) => boolean): number {
  return rows.reduce((s, e) => s + (!pred || pred(e) ? e.amount : 0), 0);
}
function pct(cur: number, prev: number): number | null {
  if (prev <= 0) return null;
  return Math.round(((cur - prev) / prev) * 100);
}

export async function computeDashboard(params: DashboardParams): Promise<DashboardData> {
  const supabase = await createClient();

  const today = todayInLima();
  const monthFrom = monthStart(0);
  const prevFrom = monthStart(-1);
  const prevTo = monthEnd(-1);
  const year = currentYearInLima();
  const mesIdx = Number(today.slice(5, 7)) - 1;
  const prevIdx = (mesIdx + 11) % 12;
  const daysThis = dayOfMonth(today);

  const desde = params.desde;
  const hasta = params.hasta;
  const isCustom =
    params.rango === "custom" &&
    !!desde && !!hasta &&
    /^\d{4}-\d{2}-\d{2}$/.test(desde) && /^\d{4}-\d{2}-\d{2}$/.test(hasta) &&
    desde <= hasta;
  const presetRango: Rango = (RANGOS as readonly string[]).includes(params.rango ?? "")
    ? (params.rango as Rango)
    : "mes";
  const rango: string = isCustom ? "custom" : presetRango;
  const tipo: Tipo = params.tipo === "cuentas" ? "cuentas" : "personal";
  const isType = (e: ExpenseRow) => (tipo === "cuentas" ? e.is_loan : !e.is_loan);
  const conceptLabel = tipo === "cuentas" ? "Prestado" : "Gasto";

  let from = monthFrom;
  let to = today;
  let periodoLargo = `de ${MES_LARGO[mesIdx]}`;
  let chipLabel: string = RANGO_LABEL[presetRango];
  const fmtShort = (d: string) => `${Number(d.slice(8, 10))} ${MES_CORTO[Number(d.slice(5, 7)) - 1]}`;
  if (isCustom) {
    from = desde!; to = hasta!;
    periodoLargo = `del ${fmtShort(desde!)} al ${fmtShort(hasta!)}`;
    chipLabel = "Personalizado";
  } else if (rango === "hoy") { from = today; to = today; periodoLargo = "de hoy"; }
  else if (rango === "ayer") { const y = yesterdayInLima(); from = y; to = y; periodoLargo = "de ayer"; }
  else if (rango === "7d") { from = daysAgoInLima(6); to = today; periodoLargo = "de los últimos 7 días"; }
  else if (rango === "mespasado") { from = prevFrom; to = prevTo; periodoLargo = `de ${MES_LARGO[prevIdx]}`; }
  else if (rango === "anio") { from = `${year}-01-01`; to = today; periodoLargo = `de ${year}`; }

  const tipoFilter = { isLoan: tipo === "cuentas" };

  const [rangeRows, prevMonthAll, yearAll, activeCategories, listed, monthBudget, pendingLoans, recurringItems, pendingImports] =
    await Promise.all([
      getExpenses(supabase, { dateFrom: from, dateTo: to }),
      getExpenses(supabase, { dateFrom: prevFrom, dateTo: prevTo }),
      getExpenses(supabase, { dateFrom: `${year}-01-01`, dateTo: today }),
      getCategories(supabase, { activeOnly: true }),
      getExpensesPage(supabase, { limit: PAGE_SIZE, offset: 0, dateFrom: from, dateTo: to, ...tipoFilter }),
      getMonthBudget(supabase, monthFrom),
      getExpenses(supabase, { isLoan: true, paid: false }),
      getRecurringPayments(supabase, monthFrom, monthEnd(0)),
      getPendingImportsCount(supabase),
    ]);

  const heroTotal = sum(rangeRows, isType);
  const heroLabel = `${tipo === "cuentas" ? "Prestado" : "Consumo"} ${periodoLargo}`;

  const usdRows = rangeRows.filter((e) => isType(e) && e.currency === "USD");
  const usd = {
    total: usdRows.reduce((s, e) => s + (e.original_amount ?? 0), 0),
    soles: sum(usdRows),
    count: usdRows.length,
  };

  let deltaTotal: number | null = null;
  if (rango === "mes") {
    const prevTotalSameDay = sum(prevMonthAll, (e) => isType(e) && dayOfMonth(e.expense_date) <= daysThis);
    deltaTotal = pct(heroTotal, prevTotalSameDay);
  }
  const metaTotal = rango === "mes" ? "vs. mismo día del mes pasado" : isCustom ? "rango personalizado" : RANGO_LABEL[presetRango].toLowerCase();

  // Dona por categoría.
  const spentByCat = new Map<string, number>();
  for (const e of rangeRows) if (isType(e)) {
    spentByCat.set(e.category_id, (spentByCat.get(e.category_id) ?? 0) + e.amount);
  }
  const catSorted = activeCategories
    .map((c) => ({ id: c.id, name: c.name, spent: spentByCat.get(c.id) ?? 0 }))
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent);
  const topCat = catSorted.slice(0, 5);
  const otros = catSorted.slice(5).reduce((s, c) => s + c.spent, 0);
  const donaItems: DonaItem[] = [
    ...topCat.map((c, i) => ({ name: c.name, monto: c.spent, color: CAT_COLORS[i] })),
    ...(otros > 0 ? [{ name: "Otros", monto: otros, color: CAT_COLORS[5] }] : []),
  ];
  const donaTotal = donaItems.reduce((s, c) => s + c.monto, 0) || 1;

  // Barras por mes.
  const byMonth = new Array(12).fill(0) as number[];
  for (const e of yearAll) if (isType(e)) byMonth[Number(e.expense_date.slice(5, 7)) - 1] += e.amount;
  const maxMonth = Math.max(...byMonth, 1);

  // Medios de pago.
  const payByType = new Map<string, { total: number; accounts: Map<string, number> }>();
  for (const e of rangeRows) if (isType(e)) {
    const name = e.payment_type_name || "Otro";
    const cur = payByType.get(name) ?? { total: 0, accounts: new Map<string, number>() };
    cur.total += e.amount;
    if (e.payment_account_name) cur.accounts.set(e.payment_account_name, (cur.accounts.get(e.payment_account_name) ?? 0) + e.amount);
    payByType.set(name, cur);
  }
  const paySorted = Array.from(payByType.entries())
    .map(([name, v]) => ({
      name,
      monto: v.total,
      accounts: Array.from(v.accounts.entries()).map(([an, am]) => ({ name: an, monto: am })).sort((x, y) => y.monto - x.monto),
    }))
    .sort((a, b) => b.monto - a.monto);
  const payTotal = paySorted.reduce((s, x) => s + x.monto, 0);
  const payTop = paySorted.slice(0, 5);
  const payMax = Math.max(1, ...payTop.map((x) => x.monto));

  // Estado de cuentas del periodo.
  const loanPeriod = rangeRows.filter((e) => e.is_loan);
  const estPend = loanPeriod.reduce((su, e) => su + (e.loan_paid ? 0 : e.amount), 0);
  const estPaid = loanPeriod.reduce((su, e) => su + (e.loan_paid ? e.amount : 0), 0);
  const estTotal = estPend + estPaid;
  const estMax = Math.max(1, estPend, estPaid);

  // Presupuesto del mes (siempre mes actual).
  const monthPersonalSpend = sum(
    yearAll,
    (e) => !e.is_loan && e.expense_date >= monthFrom && e.expense_date <= today
  );
  const budgetTotal = monthBudget.total;
  const pctUsed = budgetTotal > 0 ? Math.min(999, Math.round((monthPersonalSpend / budgetTotal) * 100)) : 0;
  const spentByCatMonth = new Map<string, number>();
  for (const e of yearAll)
    if (!e.is_loan && e.expense_date >= monthFrom && e.expense_date <= today)
      spentByCatMonth.set(e.category_id, (spentByCatMonth.get(e.category_id) ?? 0) + e.amount);
  const budgetRowsAll: BudgetRow[] = activeCategories
    .map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      spent: spentByCatMonth.get(c.id) ?? 0,
      budget: ((monthBudget.percents.get(c.id) ?? 0) / 100) * monthBudget.total,
    }))
    .filter((r) => r.budget > 0)
    .sort((a, b) => b.spent / Math.max(1, b.budget) - a.spent / Math.max(1, a.budget));

  // Cuentas por cobrar (pendientes).
  const porCobrar = sum(pendingLoans);
  const personasCount = new Set(pendingLoans.map((e) => e.loan_person_id).filter(Boolean)).size;
  const byPerson = new Map<string, { name: string; total: number }>();
  for (const e of pendingLoans) {
    const id = e.loan_person_id ?? "sin";
    const cur = byPerson.get(id) ?? { name: e.loan_person_name ?? "Sin persona", total: 0 };
    cur.total += e.amount;
    byPerson.set(id, cur);
  }
  const allDebtors: Debtor[] = Array.from(byPerson.entries())
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.total - a.total);

  const recPendientes = recurringItems.filter((r) => !r.paid && !r.skipped);
  const recurring = {
    comprometido: recurringItems.reduce((su, r) => su + (r.paid ? r.paid.amount : (r.skipped ? 0 : r.amount)), 0),
    pagadoTotal: recurringItems.reduce((su, r) => su + (r.paid?.amount ?? 0), 0),
    count: recurringItems.length,
    paidCount: recurringItems.length - recPendientes.length,
    pendientes: recPendientes
      .slice()
      .sort((a, b) => (a.dueDay ?? 99) - (b.dueDay ?? 99))
      .slice(0, 4)
      .map((r) => ({ id: r.id, name: r.name, amount: r.amount, dueDay: r.dueDay, icon: r.categoryIcon })),
  };

  return {
    tipo, rango, desde, hasta, today, chipLabel, conceptLabel,
    heroLabel, heroTotal, usd, deltaTotal, metaTotal,
    donaItems, donaTotal,
    budgetTotal, monthPersonalSpend, pctUsed, budgetRowsAll, budgetMonth: monthFrom, recurring,
    year, mesIdx, byMonth, maxMonth,
    payTop, payTotal, payMax,
    estPend, estPaid, estTotal, estMax,
    porCobrar, personasCount, allDebtors,
    from, to, pendingImports,
    listed: { expenses: listed.expenses, total: listed.total },
  };
}

export async function computeModalData(): Promise<ModalData> {
  const supabase = await createClient();
  const monthFrom = monthStart(0);
  const allExp = await getExpenses(supabase, {});

  const explorerRows = allExp.map((e) => ({
    categoryId: e.category_id,
    categoryName: e.category_name,
    amount: e.amount,
    isLoan: e.is_loan,
    paymentTypeId: e.payment_type_id,
    tagIds: e.tags.map((t) => t.id),
    date: e.expense_date,
  }));
  const explorerPaymentTypes = (() => {
    const m = new Map<string, string>();
    for (const e of allExp) if (e.payment_type_id) m.set(e.payment_type_id, e.payment_type_name);
    return Array.from(m.entries()).map(([id, name]) => ({ id, name }));
  })();
  const explorerTags = (() => {
    const m = new Map<string, string>();
    for (const e of allExp) for (const t of e.tags) m.set(t.id, t.name);
    return Array.from(m.entries()).map(([id, name]) => ({ id, name }));
  })();

  const accountRows = allExp
    .filter((e) => e.is_loan)
    .map((e) => ({
      personId: e.loan_person_id ?? "sin",
      personName: e.loan_person_name ?? "Sin persona",
      amount: e.amount,
      paid: e.loan_paid,
      date: e.expense_date,
    }));
  const accountPersons = (() => {
    const m = new Map<string, string>();
    for (const e of allExp) if (e.is_loan) m.set(e.loan_person_id ?? "sin", e.loan_person_name ?? "Sin persona");
    return Array.from(m.entries()).map(([id, name]) => ({ id, name }));
  })();
  const accountsFrom = accountRows.length > 0 ? accountRows.map((r) => r.date).reduce((a, b) => (a < b ? a : b)) : monthFrom;

  const consumoRows = allExp.map((e) => ({
    id: e.id,
    description: e.description ?? "",
    categoryName: e.category_name,
    categoryIcon: e.category_icon,
    amount: e.amount,
    currency: e.currency,
    originalAmount: e.original_amount,
    isLoan: e.is_loan,
    personName: e.loan_person_name,
    paymentTypeId: e.payment_type_id,
    tagIds: e.tags.map((t) => t.id),
    date: e.expense_date,
  }));

  return { explorerRows, consumoRows, accountRows, accountPersons, explorerPaymentTypes, explorerTags, accountsFrom };
}
