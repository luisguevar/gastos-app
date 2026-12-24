"use client";

import { useState, useTransition } from "react";
import { IconCheck, IconPencil, IconX } from "@tabler/icons-react";
import type { CatalogActionState } from "@/app/actions/catalogs";

export function NameEditor({
  id,
  name,
  activa,
  renameAction,
  emptyLabel,
}: {
  id: string;
  name: string;
  activa: boolean;
  renameAction: (id: string, name: string) => Promise<CatalogActionState>;
  emptyLabel?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await renameAction(id, value);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setEditing(false);
      setError(null);
    });
  }

  if (editing) {
    return (
      <div className="vlt-editrow">
        <input className="vlt-input" style={{ padding: "7px 10px" }} value={value} autoFocus disabled={isPending} onChange={(e) => setValue(e.target.value)} />
        <button type="button" className="vlt-iconic ok" onClick={save} disabled={isPending} aria-label="Guardar"><IconCheck size={17} /></button>
        <button type="button" className="vlt-iconic" onClick={() => { setEditing(false); setError(null); }} disabled={isPending} aria-label="Cancelar"><IconX size={17} /></button>
        {error ? <span className="vlt-ferr">{error}</span> : null}
      </div>
    );
  }

  return (
    <span className="vlt-mname">
      <span className={`nm${activa ? "" : " off"}`}>{name || emptyLabel}</span>
      <button type="button" className="vlt-iconic" onClick={() => { setValue(name); setError(null); setEditing(true); }} aria-label={`Editar ${name || emptyLabel}`}>
        <IconPencil size={14} />
      </button>
    </span>
  );
}
