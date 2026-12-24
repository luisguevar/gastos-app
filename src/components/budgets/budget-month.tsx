"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconCheck, IconRotate, IconChevronDown } from "@tabler/icons-react";
import { iconByKey } from "@/lib/category-icons";
import { formatCurrency } from "@/lib/format";
import { saveMonthBudget, resetMonthBudget, type PercentEntry } from "@/app/actions/budgets";

const round2 = (n: number) => Math.round(n * 100) / 100;
const GREEN = "linear-gradient(90deg,#22c55e,#16a34a)";
const AMBER = "linear-gradient(90deg,#f59e0b,#b45309)";
const RED = "linear-gradient(90deg,#f87171,#dc2626)";

export type BudgetCatRow = {
  id: string;
  name: string;
  icon: string | null;
  percent: number;
  spent: number;
};

export function BudgetMonth({
  month,
  monthLabel,
  rows,
  total: initialTotal,
  spentTotal,
  overridden,
  isCurrent,
  daysLeft,
  projected,
}: {
  month: string;
  monthLabel: string;
  rows: BudgetCatRow[];
  total: number;
  spentTotal: number;
  overridden: boolean;
  isCurrent: boolean;
  daysLeft: number;
  projected: number | null;
}) {
  const router = useRouter();
  const [total, setTotal] = useState(initialTotal);
  const [percents, setPercents] = useState<Record<string, number>>(() => {
    const o: Record<string, number> = {};
    for (const r of rows) o[r.id] = r.percent;
    return o;
  });
  const [isPending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUnbudgeted, setShowUnbudgeted] = useState(false);

  const sum = round2(Object.values(percents).reduce((s, v) => s + (v || 0), 0));
  const over = sum > 100.001;
  const restante = round2(total - spentTotal);
  const overallPct = total > 0 ? (spentTotal / total) * 100 : 0;

  const budgetedRows = rows.filter((r) => r.percent > 0);
  const unbudgetedRows = rows.filter((r) => r.percent <= 0);
  const spentUnbudgeted = round2(unbudgetedRows.reduce((s, r) => s + r.spent, 0));

  function setPct(id: string, v: number) {
    setPercents((p) => ({ ...p, [id]: Number.isFinite(v) ? v : 0 }));
    setSaved(false);
  }
  function setAmt(id: string, amount: number) {
    setPct(id, total > 0 ? round2((amount / total) * 100) : 0);
  }

  function save() {
    setError(null);
    const entries: PercentEntry[] = rows.map((r) => ({ categoryId: r.id, percent: percents[r.id] || 0 }));
    start(async () => {
      const res = await saveMonthBudget(month, total, entries);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }
  function reset() {
    start(async () => {
      await resetMonthBudget(month);
      router.refresh();
    });
  }

  const projOver = projected !== null && projected > total;

  function renderRow(r: BudgetCatRow) {
    const Icon = iconByKey(r.icon);
    const pct = percents[r.id] || 0;
    const amt = round2((pct / 100) * total);
    const usedPct = amt > 0 ? (r.spent / amt) * 100 : r.spent > 0 ? 999 : 0;
    const grad = usedPct > 100 ? RED : usedPct >= 80 ? AMBER : GREEN;
    const sinPresu = amt <= 0;
    return (
      <li key={r.id} className="vlt-brow">
        <div className="vlt-ci">
          <Icon size={17} stroke={1.9} />
        </div>
        <div className="vlt-brow-body">
          <div className="vlt-brow-top">
            <span className="vlt-brow-nm">{r.name}</span>
            {sinPresu ? <span className="vlt-tagmini">por asignar</span> : null}
          </div>
          <div className="vlt-track" style={{ marginTop: 6 }}>
            <span style={{ width: `${Math.min(100, usedPct)}%`, backgroundImage: grad }} />
          </div>
          <div className="vlt-brow-meta">
            Gastado <b className="tnum">{formatCurrency(r.spent)}</b>
            {sinPresu ? "" : ` de ${formatCurrency(amt)} · ${Math.round(usedPct)}%`}
          </div>
        </div>
        <div className="vlt-brow-edit">
          <span className="vlt-ineh">
            <input
              className="vlt-input vlt-pctin tnum"
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={pct}
              onChange={(e) => setPct(r.id, Number(e.target.value) || 0)}
            />
            %
          </span>
          <span className="vlt-ineh">
            S/
            <input
              className="vlt-input vlt-amtin tnum"
              type="number"
              min="0"
              step="0.01"
              value={amt}
              onChange={(e) => setAmt(r.id, Number(e.target.value) || 0)}
            />
          </span>
        </div>
      </li>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section className="vlt-card">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div>
            <div className="vlt-flabel">Presupuesto de {monthLabel}</div>
            <div className="vlt-btotal">
              <span className="cur">S/</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={total}
                onChange={(e) => {
                  setTotal(Number(e.target.value) || 0);
                  setSaved(false);
                }}
              />
            </div>
          </div>
          <div className="vlt-sumrow">
            <div className="vlt-sumi">
              <small>Gastado</small>
              <b className="tnum">{formatCurrency(spentTotal)}</b>
            </div>
            <div className={`vlt-sumi ${restante < 0 ? "bad" : "good"}`}>
              <small>Restante</small>
              <b className="tnum">{formatCurrency(restante)}</b>
            </div>
            {isCurrent ? (
              <div className="vlt-sumi">
                <small>Días restantes</small>
                <b className="tnum">{daysLeft}</b>
              </div>
            ) : null}
          </div>
        </div>

        <div className="vlt-obar">
          <span style={{ width: `${Math.min(100, overallPct)}%`, backgroundImage: overallPct > 100 ? RED : GREEN }} />
        </div>

        {isCurrent && projected !== null ? (
          <div className="vlt-proj">
            <span className={`vlt-projpill ${projOver ? "bad" : "ok"}`}>{projOver ? "Ritmo alto" : "En camino"}</span>
            <span>
              A este ritmo terminarías en <b style={{ color: projOver ? "var(--vlt-bad)" : "var(--vlt-ink)" }}>{formatCurrency(projected)}</b>
              {projOver ? ` — ${formatCurrency(round2(projected - total))} sobre tu techo.` : "."}
            </span>
          </div>
        ) : null}
      </section>

      <section className="vlt-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div className="vlt-h4">Por categoría</div>
          {overridden ? <span className="vlt-softpill">Ajustado este mes</span> : null}
        </div>
        <p className="vlt-page-sub" style={{ marginBottom: 6 }}>
          Ajusta el % (o el monto) para este mes. El próximo mes vuelve a tu presupuesto por defecto.
        </p>

        {budgetedRows.length > 0 ? (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{budgetedRows.map(renderRow)}</ul>
        ) : (
          <p className="vlt-empty" style={{ padding: "14px 0", textAlign: "center" }}>
            Aún no asignas presupuesto a ninguna categoría.
          </p>
        )}

        {unbudgetedRows.length > 0 ? (
          <div>
            <button type="button" className={`vlt-collbtn${showUnbudgeted ? " open" : ""}`} onClick={() => setShowUnbudgeted((v) => !v)}>
              <span>
                {showUnbudgeted ? "Ocultar" : "Ver"} categorías sin presupuesto ({unbudgetedRows.length})
                {!showUnbudgeted && spentUnbudgeted > 0 ? ` · gastado ${formatCurrency(spentUnbudgeted)}` : ""}
              </span>
              <IconChevronDown size={16} className="chev" />
            </button>
            {showUnbudgeted ? <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{unbudgetedRows.map(renderRow)}</ul> : null}
          </div>
        ) : null}

        <div className="vlt-bfoot">
          <div>
            <span className={over ? "over" : undefined}>
              Asignado <b className="tnum">{sum}%</b>
            </span>
            <span> · sin asignar <b className="tnum">{round2(Math.max(0, 100 - sum))}%</b></span>
            {over ? <span className="over"> · La suma supera el 100%.</span> : null}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {overridden ? (
              <button type="button" className="vlt-btn vlt-btn-ghost vlt-btn-sm" onClick={reset} disabled={isPending}>
                <IconRotate size={15} /> Restablecer
              </button>
            ) : null}
            <button type="button" className="vlt-btn vlt-btn-pri vlt-btn-sm" onClick={save} disabled={over || isPending}>
              {isPending ? "Guardando…" : saved ? (<><IconCheck size={16} /> Guardado</>) : "Guardar mes"}
            </button>
          </div>
        </div>
        {error ? <p className="vlt-ferr" style={{ marginTop: 8 }}>{error}</p> : null}
      </section>
    </div>
  );
}
