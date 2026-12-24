"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const PRESETS: { key: string; label: string }[] = [
  { key: "hoy", label: "Hoy" },
  { key: "ayer", label: "Ayer" },
  { key: "7d", label: "Últimos 7 días" },
  { key: "mes", label: "Este mes" },
  { key: "mespasado", label: "Mes pasado" },
  { key: "anio", label: "Este año" },
];

function ymd(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function PeriodoMenu({
  rango,
  tipo,
  desde,
  hasta,
  today,
  onPick,
}: {
  rango: string;
  tipo: string;
  desde?: string;
  hasta?: string;
  today: string;
  onPick?: (q: { rango: string; desde?: string; hasta?: string }) => void;
}) {
  const router = useRouter();
  const initY = desde ? Number(desde.slice(0, 4)) : Number(today.slice(0, 4));
  const initM = desde ? Number(desde.slice(5, 7)) - 1 : Number(today.slice(5, 7)) - 1;
  const [view, setView] = useState({ y: initY, m: initM });
  const [start, setStart] = useState<string | null>(rango === "custom" ? desde ?? null : null);
  const [end, setEnd] = useState<string | null>(rango === "custom" ? hasta ?? null : null);

  const go = (key: string) => { if (onPick) { onPick({ rango: key }); } else { router.push(`?rango=${key}&tipo=${tipo}`); } };

  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells: number[] = [];
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(0);

  const pick = (d: number) => {
    const date = ymd(view.y, view.m, d);
    if (date > today) return;
    if (!start || (start && end)) {
      setStart(date);
      setEnd(null);
      return;
    }
    if (date < start) {
      setStart(date);
      return;
    }
    setEnd(date);
    if (onPick) { onPick({ rango: "custom", desde: start, hasta: date }); }
    else { router.push(`?rango=custom&desde=${start}&hasta=${date}&tipo=${tipo}`); }
  };

  const prevMonth = () => setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }));
  const nextMonth = () => setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }));

  return (
    <div className="vlt-pmenu">
      <div className="vlt-pre">
        {PRESETS.map((p) => (
          <button key={p.key} className={p.key === rango ? "on" : ""} onClick={() => go(p.key)} type="button">
            {p.label}
          </button>
        ))}
      </div>
      <div className="vlt-cal">
        <div className="vlt-calhead">
          <b>{MESES[view.m]} de {view.y}</b>
          <div className="vlt-calnav">
            <button onClick={prevMonth} type="button" aria-label="Mes anterior"><IconChevronLeft size={16} /></button>
            <button onClick={nextMonth} type="button" aria-label="Mes siguiente"><IconChevronRight size={16} /></button>
          </div>
        </div>
        <div className="vlt-calgrid">
          {cells.map((d, i) => {
            if (d <= 0) return <span className="vlt-day pad" key={i} />;
            const date = ymd(view.y, view.m, d);
            const fut = date > today;
            const isEnd = date === start || date === end;
            const inRange = !!start && !!end && date > start && date < end;
            return (
              <button
                key={i}
                type="button"
                disabled={fut}
                className={`vlt-day${fut ? " fut" : ""}${isEnd ? " sel" : ""}${inRange ? " inr" : ""}`}
                onClick={() => pick(d)}
              >
                {d}
              </button>
            );
          })}
        </div>
        <div className="vlt-calhint">Toca dos fechas para elegir un rango</div>
      </div>
    </div>
  );
}
