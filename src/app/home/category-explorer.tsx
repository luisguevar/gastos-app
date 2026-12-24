"use client";

import { useState } from "react";
import { DonutChart } from "./donut-chart";
import { CAT_COLORS, money, money0, toggle, DateRange, MultiSelect, ResetButton, SearchBox, type Opt } from "./filter-ui";

type Row = {
  categoryId: string;
  categoryName: string;
  amount: number;
  isLoan: boolean;
  paymentTypeId: string | null;
  tagIds: string[];
  date: string;
};

export function CategoryExplorer({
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

  let f = rows.filter((r) => (!from || r.date >= from) && (!to || r.date <= to));
  if (tipos.length > 0) f = f.filter((r) => (tipos.includes("gastos") && !r.isLoan) || (tipos.includes("cuentas") && r.isLoan));
  if (medios.length > 0) f = f.filter((r) => r.paymentTypeId !== null && medios.includes(r.paymentTypeId));
  if (etiquetas.length > 0) f = f.filter((r) => r.tagIds.some((id) => etiquetas.includes(id)));
  if (q.trim()) { const needle = q.trim().toLowerCase(); f = f.filter((r) => r.categoryName.toLowerCase().includes(needle)); }

  const byCat = new Map<string, { name: string; total: number }>();
  for (const r of f) {
    const c = byCat.get(r.categoryId) ?? { name: r.categoryName, total: 0 };
    c.total += r.amount;
    byCat.set(r.categoryId, c);
  }
  const sorted = Array.from(byCat.values()).sort((a, b) => b.total - a.total);
  const top = sorted.slice(0, 5);
  const otros = sorted.slice(5).reduce((s, c) => s + c.total, 0);
  const items = [
    ...top.map((c, i) => ({ name: c.name, monto: c.total, color: CAT_COLORS[i] })),
    ...(otros > 0 ? [{ name: "Otros", monto: otros, color: CAT_COLORS[5] }] : []),
  ];
  const total = items.reduce((s, c) => s + c.monto, 0);
  const dirty = tipos.length + medios.length + etiquetas.length > 0 || q.trim() !== "" || from !== defaultFrom || to !== defaultTo;

  return (
    <div className="vlt-exp">
      <div className="vlt-exp-filters">
        <SearchBox value={q} onChange={setQ} placeholder="Buscar categoría…" />
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} />
        <MultiSelect label="Tipo" options={[{ id: "gastos", name: "Gastos" }, { id: "cuentas", name: "Cuentas" }]} selected={tipos} onToggle={(id) => setTipos((t) => toggle(t, id))} />
        {paymentTypes.length > 0 && <MultiSelect label="Medio de pago" options={paymentTypes} selected={medios} onToggle={(id) => setMedios((m) => toggle(m, id))} />}
        {tags.length > 0 && <MultiSelect label="Etiqueta" options={tags} selected={etiquetas} onToggle={(id) => setEtiquetas((x) => toggle(x, id))} />}
        <ResetButton show={dirty} onReset={() => { setTipos([]); setMedios([]); setEtiquetas([]); setQ(""); setFrom(defaultFrom); setTo(defaultTo); }} />
      </div>

      <div className="vlt-exp-chart">
        <div className="vlt-exp-total tnum">{money(total)}</div>
        {items.length > 0 ? (
          <div className="vlt-donarow">
            <DonutChart items={items} total={total || 1} centerLabel={money0(total)} />
            <div className="vlt-leg">
              {items.map((c) => (
                <div className="vlt-lrow" key={c.name}>
                  <span className="vlt-d" style={{ background: c.color }} />
                  <span className="vlt-nm">{c.name}</span>
                  <span className="vlt-am tnum">{money(c.monto)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="vlt-empty" style={{ padding: "30px 0", textAlign: "center" }}>Sin gastos para estos filtros</div>
        )}
      </div>
    </div>
  );
}
