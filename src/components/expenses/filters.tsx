"use client";

import { useEffect, useRef, useState } from "react";
import { IconSearch, IconCalendar, IconChevronDown, IconFilter, IconX } from "@tabler/icons-react";
import { useConsumos } from "@/components/expenses/view";
import { TagFilter } from "@/components/expenses/tag-filter";
import type { Catalog } from "@/lib/types";
import type { ConsumosFilterValues } from "@/lib/expense-filters";

const TIPOS = [
  { k: "todos", l: "Todos" },
  { k: "gastos", l: "Gastos" },
  { k: "prestamos", l: "Cuentas" },
];
const PERIODOS = [
  { k: "hoy", l: "Hoy" },
  { k: "semana", l: "Semana" },
  { k: "mes", l: "Mes" },
  { k: "todo", l: "Todo" },
  { k: "rango", l: "Rango" },
];
const ESTADOS: Record<string, string> = { pendientes: "Pendientes", pagados: "Pagados" };

function shortDate(d: string): string {
  if (!d || d.length < 10) return "";
  return `${d.slice(8, 10)}/${d.slice(5, 7)}`;
}

export function ConsumosFilters({
  values,
  categories,
  tags,
  paymentTypes,
  people,
}: {
  values: ConsumosFilterValues;
  categories: Catalog[];
  tags: Catalog[];
  paymentTypes: Catalog[];
  people: Catalog[];
}) {
  const { applyFilters } = useConsumos();
  const [q, setQ] = useState(values.q);
  const [panelOpen, setPanelOpen] = useState(false);
  const [perOpen, setPerOpen] = useState(false);

  function nav(patch: Partial<ConsumosFilterValues>) {
    applyFilters(patch);
  }

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      if (q !== values.q) nav({ q });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const showLoanFilters = values.tipo !== "gastos";

  // Etiqueta del periodo para el trigger.
  const periodLabel =
    values.periodo === "rango" && values.from && values.to
      ? `${shortDate(values.from)} – ${shortDate(values.to)}`
      : PERIODOS.find((p) => p.k === (values.periodo || "mes"))?.l ?? "Mes";

  // Conteo de filtros secundarios activos (para el badge).
  const panelCount = [values.cat, values.etiquetas.length > 0 ? "x" : "", values.pago, values.persona, values.estado].filter(Boolean).length;

  // Chips de filtros activos (removibles).
  const catName = categories.find((c) => c.id === values.cat)?.name;
  const pagoName = paymentTypes.find((p) => p.id === values.pago)?.name;
  const personaName = people.find((p) => p.id === values.persona)?.name;
  const tagNames = tags.filter((t) => values.etiquetas.includes(t.id)).map((t) => t.name);

  type ActiveChip = { key: string; label: string; value: string; onRemove: () => void };
  const chips: ActiveChip[] = [];
  if (values.tipo && values.tipo !== "todos") chips.push({ key: "tipo", label: "", value: values.tipo === "gastos" ? "Solo gastos" : "Solo cuentas", onRemove: () => nav({ tipo: "todos" }) });
  if (catName) chips.push({ key: "cat", label: "Categoría", value: catName, onRemove: () => nav({ cat: "" }) });
  if (tagNames.length > 0) chips.push({ key: "tags", label: "Etiquetas", value: tagNames.length <= 2 ? tagNames.join(", ") : `${tagNames.slice(0, 2).join(", ")} +${tagNames.length - 2}`, onRemove: () => nav({ etiquetas: [] }) });
  if (pagoName) chips.push({ key: "pago", label: "Medio", value: pagoName, onRemove: () => nav({ pago: "" }) });
  if (personaName) chips.push({ key: "persona", label: "Persona", value: personaName, onRemove: () => nav({ persona: "" }) });
  if (values.estado) chips.push({ key: "estado", label: "Estado", value: ESTADOS[values.estado] ?? values.estado, onRemove: () => nav({ estado: "" }) });

  function clearAll() {
    setQ("");
    nav({ tipo: "todos", q: "", cat: "", etiquetas: [], pago: "", persona: "", estado: "" });
  }

  return (
    <div className="vlt-card">
      <div className="vlt-xrow">
        <div className="vlt-xsearch">
          <IconSearch size={17} stroke={2.2} />
          <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar descripción…" />
        </div>

        <div className="vlt-seg">
          {TIPOS.map((t) => {
            const on = (values.tipo || "todos") === t.k;
            return (
              <button key={t.k} type="button" className={on ? "on" : undefined} onClick={() => nav({ tipo: t.k })}>
                {t.l}
              </button>
            );
          })}
        </div>

        <details className="vlt-dd" open={perOpen} onToggle={(e) => setPerOpen((e.currentTarget as HTMLDetailsElement).open)}>
          <summary className="vlt-xctl">
            <span className="lead"><IconCalendar size={15} stroke={1.9} /></span>
            {periodLabel}
            <span className="chev"><IconChevronDown size={14} stroke={2} /></span>
          </summary>
          <div className="vlt-xpmenu">
            <div className="vlt-pre">
              {PERIODOS.map((p) => {
                const on = (values.periodo || "mes") === p.k;
                return (
                  <button
                    key={p.k}
                    type="button"
                    className={on ? "on" : ""}
                    onClick={() => {
                      nav({ periodo: p.k });
                      if (p.k !== "rango") setPerOpen(false);
                    }}
                  >
                    {p.l}
                  </button>
                );
              })}
            </div>
            {values.periodo === "rango" ? (
              <div className="vlt-dates" style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                <input className="tnum" type="date" value={values.from} max={values.to || undefined} onChange={(e) => nav({ from: e.target.value })} aria-label="Desde" />
                <input className="tnum" type="date" value={values.to} min={values.from || undefined} onChange={(e) => nav({ to: e.target.value })} aria-label="Hasta" />
              </div>
            ) : null}
          </div>
        </details>

        <button type="button" className="vlt-xctl" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen}>
          <span className="lead"><IconFilter size={15} stroke={1.9} /></span>
          Filtros
          {panelCount > 0 ? <span className="vlt-xbadge">{panelCount}</span> : null}
          <span className="chev"><IconChevronDown size={14} stroke={2} /></span>
        </button>
      </div>

      {chips.length > 0 ? (
        <div className="vlt-xchips">
          {chips.map((c) => (
            <span className="vlt-xchip" key={c.key}>
              {c.label ? <b>{c.label}:</b> : null} {c.value}
              <button type="button" className="x" onClick={c.onRemove} aria-label={`Quitar ${c.label || c.value}`}>
                <IconX size={11} stroke={2.5} />
              </button>
            </span>
          ))}
          <button type="button" className="vlt-xclear" onClick={clearAll}>Limpiar todo</button>
        </div>
      ) : null}

      {panelOpen ? (
        <div className="vlt-xpanel">
          <div className="vlt-xfield">
            <label>Categoría</label>
            <select value={values.cat} onChange={(e) => nav({ cat: e.target.value })}>
              <option value="">Todas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="vlt-xfield">
            <label>Etiquetas</label>
            <TagFilter tags={tags} selected={values.etiquetas} mode={values.tagMode} onApply={(sel, m) => nav({ etiquetas: sel, tagMode: m })} />
          </div>

          <div className="vlt-xfield">
            <label>Medio de pago</label>
            <select value={values.pago} onChange={(e) => nav({ pago: e.target.value })}>
              <option value="">Todos</option>
              {paymentTypes.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {showLoanFilters ? (
            <>
              <div className="vlt-xfield">
                <label>Persona</label>
                <select value={values.persona} onChange={(e) => nav({ persona: e.target.value })}>
                  <option value="">Todas</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="vlt-xfield">
                <label>Estado</label>
                <select value={values.estado} onChange={(e) => nav({ estado: e.target.value })}>
                  <option value="">Todos</option>
                  <option value="pendientes">Pendientes</option>
                  <option value="pagados">Pagados</option>
                </select>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
