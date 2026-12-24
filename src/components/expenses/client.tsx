"use client";

import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/format";
import { queryPage, querySummary, type ExpensesSummary } from "@/app/actions/expenses-query";
import { PERIODO_LABEL, filtersToUrl, type ConsumosFilterValues } from "@/lib/expense-filters";
import { ConsumosCtx, Overlay, Pager } from "@/components/expenses/view";
import { ConsumosFilters } from "@/components/expenses/filters";
import { ConsumosHeaderActions } from "@/components/expenses/header-actions";
import { ConsumosList } from "@/components/expenses/list";
import type { Catalog, Category, ExpenseRow, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

const PAGE_SIZE = 15;

type Chip = { label: string; value: string; accent?: "primary" | "muted" | "good" | "bad" };

function mergeActiveWithUsed<T extends { id: string; name: string }>(active: T[], used: { id: string; name: string }[]): T[] {
  const ids = new Set(active.map((a) => a.id));
  const merged = [...active];
  for (const u of used) {
    if (u.id && !ids.has(u.id)) {
      merged.push({ ...u, activa: false } as unknown as T);
      ids.add(u.id);
    }
  }
  return merged;
}

export function ExpensesClient({
  initialFilters,
  initialPage,
  initialRows,
  initialTotal,
  initialSummary,
  allCategories,
  allPaymentTypes,
  allPeople,
  allTags,
  activeCategories,
  activePaymentTypes,
  activePaymentAccounts,
  activeTags,
  activePeople,
}: {
  initialFilters: ConsumosFilterValues;
  initialPage: number;
  initialRows: ExpenseRow[];
  initialTotal: number;
  initialSummary: ExpensesSummary;
  allCategories: Catalog[];
  allPaymentTypes: Catalog[];
  allPeople: Catalog[];
  allTags: Catalog[];
  activeCategories: Category[];
  activePaymentTypes: PaymentType[];
  activePaymentAccounts: PaymentAccount[];
  activeTags: Tag[];
  activePeople: Person[];
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(initialPage);
  const [rows, setRows] = useState(initialRows);
  const [total, setTotal] = useState(initialTotal);
  const [summary, setSummary] = useState(initialSummary);
  const [pending, setPending] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  async function run(nf: ConsumosFilterValues, np: number, withSummary: boolean) {
    setPending(true);
    try {
      const [pg, sm] = await Promise.all([queryPage(nf, np), withSummary ? querySummary(nf) : Promise.resolve(null)]);
      setRows(pg.rows);
      setTotal(pg.total);
      if (sm) setSummary(sm);
      if (typeof window !== "undefined") window.history.replaceState(null, "", filtersToUrl(nf, np));
    } finally {
      setPending(false);
    }
  }
  function applyFilters(patch: Partial<ConsumosFilterValues>) {
    const nf = { ...filters, ...patch };
    setFilters(nf);
    setPage(1);
    void run(nf, 1, true);
  }
  function goToPage(p: number) {
    const np = Math.min(Math.max(1, p), totalPages);
    if (np === page) return;
    setPage(np);
    void run(filters, np, false);
  }
  function refetch() {
    void run(filters, page, true);
  }

  const tipo = filters.tipo;
  const chips = useMemo<Chip[]>(() => {
    const f = formatCurrency;
    const cobrarAccent: Chip["accent"] = summary.porCobrar > 0 ? "bad" : "muted";
    if (tipo === "gastos")
      return [
        { label: "Gastos", value: f(summary.gastos), accent: "primary" },
        { label: "Movimientos", value: String(total) },
      ];
    if (tipo === "prestamos")
      return [
        { label: "Prestado", value: f(summary.prestado), accent: "primary" },
        { label: "Por cobrar", value: f(summary.porCobrar), accent: cobrarAccent },
        { label: "Cobrado", value: f(summary.cobrado), accent: "good" },
      ];
    return [
      { label: "Total del período", value: f(summary.totalMonto), accent: "primary" },
      { label: "Gastos", value: f(summary.gastos) },
      { label: "Prestado", value: f(summary.prestado) },
      { label: "Por cobrar", value: f(summary.porCobrar), accent: cobrarAccent },
    ];
  }, [tipo, summary, total]);

  const debtors = useMemo(() => {
    if (tipo !== "prestamos") return [] as { id: string; name: string; total: number }[];
    const nameOf = new Map(allPeople.map((p) => [p.id, p.name]));
    return summary.debtors.map((d) => ({ id: d.id, name: nameOf.get(d.id) ?? "—", total: d.total }));
  }, [tipo, summary.debtors, allPeople]);

  const usedCategories = rows.map((r) => ({ id: r.category_id, name: r.category_name }));
  const usedPaymentTypes = rows.map((r) => ({ id: r.payment_type_id, name: r.payment_type_name }));
  const usedPaymentAccounts = rows.filter((r) => r.payment_account_id).map((r) => ({ id: r.payment_account_id as string, name: r.payment_account_name as string }));
  const usedTags = rows.flatMap((r) => r.tags);
  const usedPeople = rows.filter((r) => r.loan_person_id).map((r) => ({ id: r.loan_person_id as string, name: r.loan_person_name as string }));
  const categoriesForForm = mergeActiveWithUsed<Category>(activeCategories, usedCategories);
  const paymentTypesForForm = mergeActiveWithUsed<PaymentType>(activePaymentTypes, usedPaymentTypes);
  const paymentAccountsForForm = mergeActiveWithUsed<PaymentAccount>(activePaymentAccounts, usedPaymentAccounts);
  const tagsForForm = mergeActiveWithUsed<Tag>(activeTags, usedTags);
  const peopleForForm = mergeActiveWithUsed<Person>(activePeople, usedPeople);

  const selectedTagIds = new Set(filters.etiquetas);
  const filterTags = allTags.filter((t) => t.activa || selectedTagIds.has(t.id));
  const filterCategories = allCategories.filter((c) => c.activa || c.id === filters.cat);
  const filterPaymentTypes = allPaymentTypes.filter((p) => p.activa || p.id === filters.pago);
  const filterPeople = allPeople.filter((p) => p.activa || p.id === filters.persona);

  return (
    <ConsumosCtx.Provider value={{ applyFilters, goToPage, refetch, pending }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1080, margin: "0 auto", width: "100%" }}>
        <div className="vlt-page-head">
          <div>
            <div className="vlt-page-t">Consumos</div>
            <div className="vlt-page-sub">{PERIODO_LABEL[filters.periodo] ?? "Este mes"} · {total} registros</div>
          </div>
          <ConsumosHeaderActions categories={categoriesForForm} paymentTypes={paymentTypesForForm} paymentAccounts={paymentAccountsForForm} tags={tagsForForm} people={peopleForForm} />
        </div>

        <div className="vlt-xsum">
          {chips.map((c) => (
            <div className={`vlt-xtile${c.accent ? " " + c.accent : ""}`} key={c.label}>
              <small>{c.label}</small>
              <b className="tnum">{c.value}</b>
            </div>
          ))}
        </div>

        <ConsumosFilters values={filters} categories={filterCategories} tags={filterTags} paymentTypes={filterPaymentTypes} people={filterPeople} />

        <Overlay>
          {tipo === "prestamos" && debtors.length > 0 ? (
            <section className="vlt-card" style={{ marginBottom: 16 }}>
              <div className="vlt-h4">Te deben</div>
              <div className="vlt-acc-list" style={{ marginTop: 8 }}>
                {debtors.map((d) => (
                  <div className="vlt-acc-row" key={d.id}>
                    <span className="vlt-acc-av">{d.name.slice(0, 1).toUpperCase()}</span>
                    <span className="vlt-acc-nm">{d.name}</span>
                    <span className="vlt-acc-am tnum">{formatCurrency(d.total)}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="vlt-card">
            <ConsumosList
              rows={rows}
              categories={categoriesForForm}
              paymentTypes={paymentTypesForForm}
              paymentAccounts={paymentAccountsForForm}
              tags={tagsForForm}
              people={peopleForForm}
              emptyLabel={total === 0 ? "Aún no registras consumos." : "No hay consumos con este filtro."}
            />
            <Pager page={page} totalPages={totalPages} total={total} />
          </section>
        </Overlay>
      </div>
    </ConsumosCtx.Provider>
  );
}
