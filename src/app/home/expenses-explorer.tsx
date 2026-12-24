"use client";

import { useEffect, useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { formatDate } from "@/lib/format";
import { ExpenseAmount } from "@/components/expense-amount";
import type { Currency } from "@/lib/money";
import { iconByKey } from "@/lib/category-icons";
import { money, toggle, DateRange, MultiSelect, ResetButton, SearchBox, type Opt } from "./filter-ui";

const PAGE_SIZE = 8;

type Row = {
  id: string;
  description: string;
  categoryName: string;
  categoryIcon: string | null;
  amount: number;
  currency: Currency;
  originalAmount: number | null;
  isLoan: boolean;
  personName: string | null;
  paymentTypeId: string | null;
  tagIds: string[];
  date: string;
};

export function ConsumosExplorer({
  rows,
  paymentTypes,
  tags,
  defaultFrom,
  defaultTo,
}: {
  rows: Row[];
  paymentTypes: Opt[];
  tags: Opt[];
  defaultFrom: string;
  defaultTo: string;
}) {
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [tipos, setTipos] = useState<string[]>([]);
  const [medios, setMedios] = useState<string[]>([]);
  const [etiquetas, setEtiquetas] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  // Resetea a la primera página cada vez que cambia un filtro.
  useEffect(() => {
    setPage(1);
  }, [from, to, tipos, medios, etiquetas, q]);

  let f = rows.filter((r) => (!from || r.date >= from) && (!to || r.date <= to));
  if (tipos.length > 0) f = f.filter((r) => (tipos.includes("gastos") && !r.isLoan) || (tipos.includes("cuentas") && r.isLoan));
  if (medios.length > 0) f = f.filter((r) => r.paymentTypeId !== null && medios.includes(r.paymentTypeId));
  if (etiquetas.length > 0) f = f.filter((r) => r.tagIds.some((id) => etiquetas.includes(id)));
  if (q.trim()) { const needle = q.trim().toLowerCase(); f = f.filter((r) => `${r.description} ${r.categoryName} ${r.personName ?? ""}`.toLowerCase().includes(needle)); }
  f = f.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const total = f.reduce((s, r) => s + r.amount, 0);
  const dirty = tipos.length + medios.length + etiquetas.length > 0 || q.trim() !== "" || from !== defaultFrom || to !== defaultTo;

  const totalPages = Math.max(1, Math.ceil(f.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageRows = f.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - current) <= 1);

  return (
    <div className="vlt-exp">
      <div className="vlt-exp-filters">
        <SearchBox value={q} onChange={setQ} placeholder="Buscar por descripción, categoría o persona…" />
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} />
        <MultiSelect label="Tipo" options={[{ id: "gastos", name: "Gastos" }, { id: "cuentas", name: "Cuentas" }]} selected={tipos} onToggle={(id) => setTipos((t) => toggle(t, id))} />
        {paymentTypes.length > 0 && <MultiSelect label="Medio de pago" options={paymentTypes} selected={medios} onToggle={(id) => setMedios((m) => toggle(m, id))} />}
        {tags.length > 0 && <MultiSelect label="Etiqueta" options={tags} selected={etiquetas} onToggle={(id) => setEtiquetas((x) => toggle(x, id))} />}
        <ResetButton show={dirty} onReset={() => { setTipos([]); setMedios([]); setEtiquetas([]); setQ(""); setFrom(defaultFrom); setTo(defaultTo); }} />
      </div>

      <div className="vlt-exp-chart">
        <div className="vlt-exp-metrics">
          <div className="vlt-expm"><small>Total</small><b className="tnum">{money(total)}</b></div>
          <div className="vlt-expm"><small>Movimientos</small><b className="tnum">{f.length}</b></div>
        </div>
        {f.length > 0 ? (
          <>
            <div className="vlt-exp-list">
              {pageRows.map((r) => {
                const Icon = iconByKey(r.categoryIcon);
                return (
                  <div className="vlt-mv" key={r.id}>
                    <div className="vlt-ci"><Icon size={19} stroke={2} /></div>
                    <div className="vlt-t">
                      <b>{r.description || r.categoryName}</b>
                      <small>
                        {r.categoryName} · {formatDate(r.date)}
                        {r.isLoan && r.personName ? ` · ${r.personName}` : ""}
                      </small>
                    </div>
                    <div className="vlt-m tnum"><ExpenseAmount amount={r.amount} currency={r.currency} originalAmount={r.originalAmount} /></div>
                  </div>
                );
              })}
            </div>
            {totalPages > 1 && (
              <div className="vlt-pager" style={{ marginTop: 10 }}>
                <button type="button" className={`vlt-pg${current <= 1 ? " off" : ""}`} onClick={() => setPage(current - 1)} disabled={current <= 1} aria-label="Anterior"><IconChevronLeft size={14} /></button>
                {pageNums.map((n, idx) => (
                  <span key={n} style={{ display: "contents" }}>
                    {idx > 0 && n - pageNums[idx - 1] > 1 && <span className="vlt-pg off">…</span>}
                    <button type="button" className={`vlt-pg${n === current ? " on" : ""}`} onClick={() => setPage(n)}>{n}</button>
                  </span>
                ))}
                <button type="button" className={`vlt-pg${current >= totalPages ? " off" : ""}`} onClick={() => setPage(current + 1)} disabled={current >= totalPages} aria-label="Siguiente"><IconChevronRight size={14} /></button>
              </div>
            )}
          </>
        ) : (
          <div className="vlt-empty" style={{ padding: "30px 0", textAlign: "center" }}>Sin consumos para estos filtros</div>
        )}
      </div>
    </div>
  );
}
