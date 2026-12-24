"use client";

import { useState, type ReactNode } from "react";

export function Tabs({ tabs }: { tabs: { key: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  return (
    <div>
      <div className="vlt-tabs2">
        {tabs.map((t) => (
          <button key={t.key} type="button" className={active === t.key ? "on" : undefined} onClick={() => setActive(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      <div>{tabs.find((t) => t.key === active)?.content}</div>
    </div>
  );
}
