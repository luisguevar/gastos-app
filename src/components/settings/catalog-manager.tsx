"use client";

import { useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { NameEditor } from "@/components/settings/name-editor";
import type { Catalog } from "@/lib/types";
import type { CatalogActionState } from "@/app/actions/catalogs";

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" className="vlt-addbtn" disabled={pending}>{pending ? "Creando…" : "+ Crear"}</button>;
}

export function CatalogManager({
  items,
  createAction,
  toggleAction,
  renameAction,
  placeholder,
}: {
  items: Catalog[];
  createAction: (prev: CatalogActionState, formData: FormData) => Promise<CatalogActionState>;
  toggleAction: (id: string, activa: boolean) => Promise<void>;
  renameAction: (id: string, name: string) => Promise<CatalogActionState>;
  placeholder: string;
}) {
  const [state, formAction] = useFormState(createAction, {});
  const [isPending, start] = useTransition();
  const sorted = [...items].sort((a, b) => Number(b.activa) - Number(a.activa));

  return (
    <div className="vlt-mgr">
      <form action={formAction} className="vlt-mgr-form">
        <input name="name" className="vlt-input" style={{ flex: 1, minWidth: 160 }} placeholder={placeholder} required />
        <Submit />
      </form>
      {state.error ? <p className="vlt-ferr">{state.error}</p> : null}
      {sorted.length === 0 ? (
        <p className="vlt-empty" style={{ padding: "14px 0", textAlign: "center" }}>Sin registros todavía.</p>
      ) : (
        <ul className="vlt-mlist">
          {sorted.map((item) => (
            <li key={item.id} className="vlt-mrow">
              <NameEditor id={item.id} name={item.name} activa={item.activa} renameAction={renameAction} />
              <button type="button" className={`vlt-togglebtn ${item.activa ? "active" : "inactive"}`} disabled={isPending} onClick={() => start(() => toggleAction(item.id, !item.activa))}>
                {item.activa ? "Desactivar" : "Reactivar"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
