"use client";

import { useState, useTransition } from "react";
import { IconCheck } from "@tabler/icons-react";
import { iconByKey } from "@/lib/category-icons";
import { formatCurrency } from "@/lib/format";
import { saveDefaultBudget, type PercentEntry } from "@/app/actions/budgets";
import type { Category } from "@/lib/types";

const round2 = (n: number) => Math.round(n * 100) / 100;
const GREEN = "linear-gradient(90deg,#22c55e,#16a34a)";
const RED = "linear-gradient(90deg,#f87171,#dc2626)";

export function BudgetConfig({
  categories,
  defaultTotal,
  defaultPercents,
}: {
  categories: Category[];
  defaultTotal: number;
  defaultPercents: Record<string, number>;
}) {
  const [total, setTotal] = useState(defaultTotal);
  const [percents, setPercents] = useState<Record<string, number>>(() => {
    const o: Record<string, number> = {};
    for (const c of categories) o[c.id] = defaultPercents[c.id] ?? 0;
    return o;
  });
  const [isPending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sum = round2(Object.values(percents).reduce((s, v) => s + (v || 0), 0));
  const over = sum > 100.001;
  const assigned = round2((sum / 100) * total);
  const sinPct = round2(100 - sum);

  function setPct(id: string, v: number) {
    setPercents((p) => ({ ...p, [id]: Number.isFinite(v) ? v : 0 }));
    setSaved(false);
  }
  function setAmt(id: string, amount: number) {
    setPct(id, total > 0 ? round2((amount / total) * 100) : 0);
  }

  function save() {
    setError(null);
    const entries: PercentEntry[] = categories.map((c) => ({ categoryId: c.id, percent: percents[c.id] || 0 }));
    start(async () => {
      const res = await saveDefaultBudget(total, entries);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <div className="vlt-cfg-sub" style={{ marginBottom: 2 }}>Ingreso mensual (presupuesto base)</div>
        <p className="vlt-page-sub">Es la base sobre la que se reparten los porcentajes. Normalmente tu ingreso del mes.</p>
        <div className="vlt-btotal">
          <span className="cur">S/</span>
          <input type="number" min="0" step="0.01" value={total} onChange={(e) => { setTotal(Number(e.target.value) || 0); setSaved(false); }} />
        </div>
      </div>

      <div>
        <div className="vlt-h4">Reparto por categoría</div>
        <p className="vlt-page-sub" style={{ marginBottom: 6 }}>
          Asigna un % a cada categoría; el monto se calcula solo (o escribe el monto y calcula el %). La suma no puede pasar de 100%.
        </p>
        <ul className="vlt-mlist">
          {categories.map((c) => {
            const Icon = iconByKey(c.icon);
            const pct = percents[c.id] || 0;
            const amt = round2((pct / 100) * total);
            return (
              <li key={c.id} className="vlt-mrow">
                <div className="vlt-ci">
                  <Icon size={16} stroke={1.9} />
                </div>
                <span className="vlt-mname">
                  <span className="nm">{c.name}</span>
                </span>
                <div className="vlt-brow-edit">
                  <span className="vlt-ineh">
                    <input className="vlt-input vlt-pctin tnum" type="number" min="0" max="100" step="0.5" value={pct} onChange={(e) => setPct(c.id, Number(e.target.value) || 0)} />
                    %
                  </span>
                  <span className="vlt-ineh">
                    S/
                    <input className="vlt-input vlt-amtin tnum" type="number" min="0" step="0.01" value={amt} onChange={(e) => setAmt(c.id, Number(e.target.value) || 0)} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--vlt-surface-2)" }}>
          <div className="vlt-obar" style={{ height: 10, marginTop: 0 }}>
            <span style={{ width: `${Math.min(100, sum)}%`, backgroundImage: over ? RED : GREEN }} />
          </div>
          <div className="vlt-bfoot" style={{ marginTop: 10, paddingTop: 0, borderTop: "none" }}>
            <span className={over ? "over" : undefined}>
              Asignado <b className="tnum">{sum}%</b> · <b className="tnum">{formatCurrency(assigned)}</b>
            </span>
            <span>
              Sin asignar <b className="tnum">{sinPct < 0 ? 0 : sinPct}%</b> · {formatCurrency(round2(((sinPct < 0 ? 0 : sinPct) / 100) * total))}
            </span>
          </div>
          {over ? <p className="vlt-ferr" style={{ marginTop: 8 }}>La suma supera el 100%. Ajusta antes de guardar.</p> : null}
          {error ? <p className="vlt-ferr" style={{ marginTop: 8 }}>{error}</p> : null}
          <button type="button" className="vlt-btn vlt-btn-pri vlt-btn-sm" style={{ marginTop: 14 }} onClick={save} disabled={over || isPending}>
            {isPending ? "Guardando…" : saved ? (<><IconCheck size={16} /> Guardado</>) : "Guardar por defecto"}
          </button>
        </div>
      </div>
    </div>
  );
}
