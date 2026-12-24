"use client";

import { useState } from "react";
import { money, toggle, DateRange, MultiSelect, ResetButton, SearchBox, type Opt } from "./filter-ui";

type Row = {
  personId: string;
  personName: string;
  amount: number;
  paid: boolean;
  date: string;
};

export function AccountsExplorer({
  rows,
  persons,
  defaultFrom,
  defaultTo,
}: {
  rows: Row[];
  persons: Opt[];
  defaultFrom: string;
  defaultTo: string;
}) {
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [personas, setPersonas] = useState<string[]>([]);
  const [estados, setEstados] = useState<string[]>(["pendiente"]);
  const [q, setQ] = useState("");

  let f = rows.filter((r) => (!from || r.date >= from) && (!to || r.date <= to));
  if (personas.length > 0) f = f.filter((r) => personas.includes(r.personId));
  if (estados.length > 0) f = f.filter((r) => (estados.includes("pendiente") && !r.paid) || (estados.includes("pagado") && r.paid));
  if (q.trim()) { const needle = q.trim().toLowerCase(); f = f.filter((r) => r.personName.toLowerCase().includes(needle)); }

  const byPerson = new Map<string, { name: string; total: number; pend: number; count: number }>();
  for (const r of f) {
    const p = byPerson.get(r.personId) ?? { name: r.personName, total: 0, pend: 0, count: 0 };
    p.total += r.amount;
    if (!r.paid) p.pend += r.amount;
    p.count += 1;
    byPerson.set(r.personId, p);
  }
  const list = Array.from(byPerson.values()).sort((a, b) => b.total - a.total);
  const totalPend = list.reduce((s, p) => s + p.pend, 0);
  const estadoDirty = estados.length !== 1 || estados[0] !== "pendiente";
  const dirty = personas.length > 0 || estadoDirty || q.trim() !== "" || from !== defaultFrom || to !== defaultTo;

  return (
    <div className="vlt-exp">
      <div className="vlt-exp-filters">
        <SearchBox value={q} onChange={setQ} placeholder="Buscar persona…" />
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} />
        {persons.length > 0 && <MultiSelect label="Persona" options={persons} selected={personas} onToggle={(id) => setPersonas((p) => toggle(p, id))} />}
        <MultiSelect label="Estado" options={[{ id: "pendiente", name: "Pendiente" }, { id: "pagado", name: "Pagado" }]} selected={estados} onToggle={(id) => setEstados((e) => toggle(e, id))} />
        <ResetButton show={dirty} onReset={() => { setPersonas([]); setEstados(["pendiente"]); setQ(""); setFrom(defaultFrom); setTo(defaultTo); }} />
      </div>

      <div className="vlt-exp-chart">
        <div className="vlt-exp-metrics">
          <div className="vlt-expm"><small>Pendiente por cobrar</small><b className="tnum">{money(totalPend)}</b></div>
          <div className="vlt-expm"><small>Personas</small><b className="tnum">{list.length}</b></div>
        </div>
        {list.length > 0 ? (
          <div className="vlt-acc-list">
            {list.map((p) => (
              <div className="vlt-acc-row" key={p.name}>
                <span className="vlt-acc-av">{p.name.slice(0, 1).toUpperCase()}</span>
                <span className="vlt-acc-nm">{p.name}<small>{p.count} {p.count === 1 ? "movimiento" : "movimientos"}</small></span>
                <span className="vlt-acc-am tnum">{money(p.total)}{p.pend > 0 && p.pend !== p.total && <small> · {money(p.pend)} pend.</small>}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="vlt-empty" style={{ padding: "30px 0", textAlign: "center" }}>Sin cuentas para estos filtros</div>
        )}
      </div>
    </div>
  );
}
