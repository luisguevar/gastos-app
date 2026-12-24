"use client";

import { IconChevronDown } from "@tabler/icons-react";

export const CAT_COLORS = ["#2f6bff", "#19b6d8", "#6b73ff", "#9a6bff", "#2dd4bf", "#9fb0cc"];

export function money(n: number): string {
  return `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
export function money0(n: number): string {
  return `S/ ${Math.round(n).toLocaleString("es-PE")}`;
}
export function toggle(arr: string[], v: string): string[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export type Opt = { id: string; name: string };

export function DateRange({
  from,
  to,
  onFrom,
  onTo,
}: {
  from: string;
  to: string;
  onFrom: (v: string) => void;
  onTo: (v: string) => void;
}) {
  return (
    <div className="vlt-fgroup">
      <span className="vlt-flabel">Rango de fechas</span>
      <div className="vlt-dates">
        <input type="date" value={from} max={to || undefined} onChange={(e) => onFrom(e.target.value)} />
        <input type="date" value={to} min={from || undefined} onChange={(e) => onTo(e.target.value)} />
      </div>
    </div>
  );
}

export function MultiSelect({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: Opt[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <details className="vlt-ms">
      <summary className="vlt-ms-trigger">
        <span className="vlt-ms-txt">
          {label}
          {selected.length > 0 && (
            <span className="vlt-ms-preview">
              {" · "}
              {options.filter((o) => selected.includes(o.id)).map((o) => o.name).join(", ")}
            </span>
          )}
        </span>
        <IconChevronDown size={15} className="vlt-ms-chev" />
      </summary>
      <div className="vlt-ms-list">
        {options.map((o) => (
          <label className="vlt-check" key={o.id}>
            <input type="checkbox" checked={selected.includes(o.id)} onChange={() => onToggle(o.id)} /> {o.name}
          </label>
        ))}
      </div>
    </details>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder = "Buscar…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="vlt-fgroup">
      <span className="vlt-flabel">Buscar</span>
      <input type="search" className="vlt-search-input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function ResetButton({ show, onReset }: { show: boolean; onReset: () => void }) {
  if (!show) return null;
  return (
    <button type="button" className="vlt-clearf" onClick={onReset}>
      Resetear filtros
    </button>
  );
}
