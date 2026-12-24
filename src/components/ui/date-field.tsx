"use client";

import { useRef, useState } from "react";
import { IconCalendar, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const DOW = ["DO", "LU", "MA", "MI", "JU", "VI", "SA"];

function ymd(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function pretty(d: string): string {
  if (!d || d.length < 10) return "—";
  return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
}

export function DateField({ name, defaultValue, max, onChange }: { name: string; defaultValue: string; max?: string; onChange?: (date: string) => void }) {
  const [value, setValue] = useState(defaultValue);
  const [view, setView] = useState({ y: Number(value.slice(0, 4)), m: Number(value.slice(5, 7)) - 1 });
  const ddRef = useRef<HTMLDetailsElement>(null);

  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const firstDow = new Date(Date.UTC(view.y, view.m, 1)).getUTCDay();
  const cells: number[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(0);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(0);

  const prevMonth = () => setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }));
  const nextMonth = () => setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }));

  function pick(d: number) {
    const date = ymd(view.y, view.m, d);
    if (max && date > max) return;
    setValue(date);
    onChange?.(date);
    if (ddRef.current) ddRef.current.open = false;
  }

  return (
    <details className="vlt-datedd" ref={ddRef}>
      <summary className="vlt-xf-datechip">
        <IconCalendar size={14} stroke={2} />
        {pretty(value)}
      </summary>
      <input type="hidden" name={name} value={value} />
      <div className="vlt-datepop">
        <div className="vlt-calhead">
          <b>{MESES[view.m]} de {view.y}</b>
          <div className="vlt-calnav">
            <button type="button" onClick={prevMonth} aria-label="Mes anterior"><IconChevronLeft size={16} /></button>
            <button type="button" onClick={nextMonth} aria-label="Mes siguiente"><IconChevronRight size={16} /></button>
          </div>
        </div>
        <div className="vlt-caldow">
          {DOW.map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="vlt-calgrid">
          {cells.map((d, i) => {
            if (d <= 0) return <span className="vlt-day pad" key={i} />;
            const date = ymd(view.y, view.m, d);
            const fut = !!max && date > max;
            const on = date === value;
            return (
              <button key={i} type="button" disabled={fut} className={`vlt-day${fut ? " fut" : ""}${on ? " sel" : ""}`} onClick={() => pick(d)}>
                {d}
              </button>
            );
          })}
        </div>
      </div>
    </details>
  );
}
