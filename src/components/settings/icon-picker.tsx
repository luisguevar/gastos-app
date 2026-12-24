"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORY_ICONS, iconByKey } from "@/lib/category-icons";

export function IconPicker({ value, onChange, disabled }: { value: string | null; onChange: (key: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const Current = iconByKey(value);

  useEffect(() => {
    if (!open) return;
    function onDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div ref={ref} className="vlt-iconwrap">
      <button type="button" className="vlt-iconbtn" disabled={disabled} onClick={() => setOpen((v) => !v)} aria-label="Elegir ícono">
        <Current size={18} stroke={1.9} />
      </button>
      {open ? (
        <div className="vlt-iconpop">
          {CATEGORY_ICONS.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" title={label} className={value === key ? "on" : undefined} onClick={() => { onChange(key); setOpen(false); }}>
              <Icon size={17} stroke={1.9} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
