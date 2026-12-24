"use client";

import { useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { iconByKey } from "@/lib/category-icons";
import { formatCurrency } from "@/lib/format";
import { loadBudgetMonth, type BudgetMonthRow } from "@/app/actions/budget-month";

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function label(month: string): string {
  return `${MESES[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
}
function shiftMonth(month: string, delta: number): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)) - 1 + delta;
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

function renderBar(r: BudgetMonthRow) {
  const used = r.budget > 0 ? Math.round((r.spent / r.budget) * 100) : 0;
  const tone = used <= 80 ? "g" : used <= 100 ? "a" : "r";
  const Icon = iconByKey(r.icon);
  return (
    <div className={`vlt-bcat ${tone}`} key={r.id}>
      <div className="vlt-ci"><Icon size={18} stroke={1.75} /></div>
      <div className="vlt-bcatb">
        <div className="vlt-bcatl">
          <span className="vlt-bcatn">{r.name}</span>
          <span className="vlt-bcata"><b>{formatCurrency(r.spent)}</b> de {formatCurrency(r.budget)}</span>
        </div>
        <div className="vlt-track"><span style={{ width: `${Math.min(100, used)}%` }} /></div>
      </div>
      <div className="vlt-bpct">{used}%</div>
    </div>
  );
}

export function BudgetExplorer({
  initialMonth,
  initialTotal,
  initialSpent,
  initialPctUsed,
  initialRows,
  maxMonth,
}: {
  initialMonth: string;
  initialTotal: number;
  initialSpent: number;
  initialPctUsed: number;
  initialRows: BudgetMonthRow[];
  maxMonth: string;
}) {
  const [month, setMonth] = useState(initialMonth);
  const [total, setTotal] = useState(initialTotal);
  const [spent, setSpent] = useState(initialSpent);
  const [pctUsed, setPctUsed] = useState(initialPctUsed);
  const [rows, setRows] = useState<BudgetMonthRow[]>(initialRows);
  const [pending, setPending] = useState(false);

  const atMax = month >= maxMonth;

  async function go(delta: number) {
    const nm = shiftMonth(month, delta);
    if (nm > maxMonth) return;
    setPending(true);
    try {
      const data = await loadBudgetMonth(nm);
      setMonth(data.month);
      setTotal(data.total);
      setSpent(data.spent);
      setPctUsed(data.pctUsed);
      setRows(data.rows);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <div className="vlt-budnav">
        <button type="button" onClick={() => go(-1)} disabled={pending} aria-label="Mes anterior"><IconChevronLeft size={16} /></button>
        <span>{label(month)}</span>
        <button type="button" onClick={() => go(1)} disabled={pending || atMax} aria-label="Mes siguiente"><IconChevronRight size={16} /></button>
      </div>
      <div className="vlt-budsub">
        {total > 0 ? `Gastado ${formatCurrency(spent)} de ${formatCurrency(total)} · ${pctUsed}%` : "Sin presupuesto definido para este mes"}
      </div>
      <div style={{ opacity: pending ? 0.5 : 1, transition: "opacity .15s", pointerEvents: pending ? "none" : "auto" }}>
        {rows.length === 0 && <div className="vlt-empty" style={{ padding: "16px 0", textAlign: "center" }}>Sin categorías con presupuesto este mes.</div>}
        {rows.map(renderBar)}
      </div>
    </div>
  );
}
