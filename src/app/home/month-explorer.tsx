"use client";

import { useState } from "react";
import { money, money0, toggle, DateRange, MultiSelect, ResetButton, type Opt } from "./filter-ui";

type Row = {
  amount: number;
  isLoan: boolean;
  paymentTypeId: string | null;
  tagIds: string[];
  date: string;
};

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export function MonthExplorer({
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

  let f = rows.filter((r) => (!from || r.date >= from) && (!to || r.date <= to));
  if (tipos.length > 0) f = f.filter((r) => (tipos.includes("gastos") && !r.isLoan) || (tipos.includes("cuentas") && r.isLoan));
  if (medios.length > 0) f = f.filter((r) => r.paymentTypeId !== null && medios.includes(r.paymentTypeId));
  if (etiquetas.length > 0) f = f.filter((r) => r.tagIds.some((id) => etiquetas.includes(id)));

  // agrupa por mes (YYYY-MM) dentro del rango
  const byMonth = new Map<string, number>();
  for (const r of f) {
    const key = r.date.slice(0, 7);
    byMonth.set(key, (byMonth.get(key) ?? 0) + r.amount);
  }
  const keys = Array.from(byMonth.keys()).sort();
  const bars = keys.map((k) => {
    const [y, m] = k.split("-");
    return { key: k, label: MESES[parseInt(m, 10) - 1], year: y, monto: byMonth.get(k) ?? 0 };
  });
  const max = Math.max(1, ...bars.map((b) => b.monto));
  const total = bars.reduce((s, b) => s + b.monto, 0);
  const avg = bars.length > 0 ? total / bars.length : 0;
  const dirty = tipos.length + medios.length + etiquetas.length > 0 || from !== defaultFrom || to !== defaultTo;

  return (
    <div className="vlt-exp">
      <div className="vlt-exp-filters">
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} />
        <MultiSelect label="Tipo" options={[{ id: "gastos", name: "Gastos" }, { id: "cuentas", name: "Cuentas" }]} selected={tipos} onToggle={(id) => setTipos((t) => toggle(t, id))} />
        {paymentTypes.length > 0 && <MultiSelect label="Medio de pago" options={paymentTypes} selected={medios} onToggle={(id) => setMedios((m) => toggle(m, id))} />}
        {tags.length > 0 && <MultiSelect label="Etiqueta" options={tags} selected={etiquetas} onToggle={(id) => setEtiquetas((x) => toggle(x, id))} />}
        <ResetButton show={dirty} onReset={() => { setTipos([]); setMedios([]); setEtiquetas([]); setFrom(defaultFrom); setTo(defaultTo); }} />
      </div>

      <div className="vlt-exp-chart">
        <div className="vlt-exp-metrics">
          <div className="vlt-expm"><small>Total</small><b className="tnum">{money(total)}</b></div>
          <div className="vlt-expm"><small>Promedio mensual</small><b className="tnum">{money(avg)}</b></div>
        </div>
        {bars.length > 0 ? (
          <div className="vlt-mbars">
            {bars.map((b) => (
              <div className="vlt-mbar" key={b.key} title={`${b.label} ${b.year} · ${money(b.monto)}`}>
                <div className="vlt-mbar-track">
                  <div className="vlt-mbar-fill" style={{ height: `${(b.monto / max) * 100}%` }} />
                </div>
                <span className="vlt-mbar-v tnum">{money0(b.monto)}</span>
                <span className="vlt-mbar-l">{b.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="vlt-empty" style={{ padding: "30px 0", textAlign: "center" }}>Sin gastos para estos filtros</div>
        )}
      </div>
    </div>
  );
}
