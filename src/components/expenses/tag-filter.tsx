"use client";

import { useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import type { Catalog } from "@/lib/types";

export function TagFilter({
  tags,
  selected,
  mode,
  onApply,
}: {
  tags: Catalog[];
  selected: string[];
  mode: string;
  onApply: (sel: string[], mode: string) => void;
}) {
  const [draft, setDraft] = useState<string[]>(selected);
  const [draftMode, setDraftMode] = useState(mode === "all" ? "all" : "any");

  function toggle(id: string) {
    setDraft((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleToggle(e: React.SyntheticEvent<HTMLDetailsElement>) {
    if (e.currentTarget.open) {
      setDraft(selected);
      setDraftMode(mode === "all" ? "all" : "any");
      return;
    }
    const changed = draftMode !== (mode === "all" ? "all" : "any") || draft.length !== selected.length || draft.some((id) => !selected.includes(id));
    if (changed) onApply(draft, draftMode);
  }

  const label = selected.length > 0 ? tags.filter((t) => selected.includes(t.id)).map((t) => t.name).join(", ") : "";

  return (
    <details className="vlt-ms" style={{ width: "auto", minWidth: 150 }} onToggle={handleToggle}>
      <summary className="vlt-ms-trigger">
        <span className="vlt-ms-txt">
          Etiquetas
          {label ? <span className="vlt-ms-preview"> · {label}</span> : null}
        </span>
        <IconChevronDown size={15} className="vlt-ms-chev" />
      </summary>
      <div className="vlt-ms-list">
        {tags.map((t) => (
          <label className="vlt-check" key={t.id}>
            <input type="checkbox" checked={draft.includes(t.id)} onChange={() => toggle(t.id)} /> {t.name}
          </label>
        ))}
        <label className="vlt-check" style={{ marginTop: 6, borderTop: "1px solid var(--vlt-track)", paddingTop: 8 }}>
          <input type="checkbox" checked={draftMode === "all"} onChange={() => setDraftMode((m) => (m === "all" ? "any" : "all"))} /> Deben cumplir todas
        </label>
      </div>
    </details>
  );
}
