"use client";

import { useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { createPaymentAccount, renamePaymentAccount, setPaymentAccountActive, setPaymentAccountLast4, type CatalogActionState } from "@/app/actions/catalogs";
import { NameEditor } from "@/components/settings/name-editor";
import type { PaymentAccount, PaymentType } from "@/lib/types";

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" className="vlt-addbtn" disabled={pending}>{pending ? "Creando…" : "+ Crear"}</button>;
}

export function PaymentAccountManager({ items, paymentTypes }: { items: PaymentAccount[]; paymentTypes: PaymentType[] }) {
  const [state, formAction] = useFormState<CatalogActionState, FormData>(createPaymentAccount, {});
  const [isPending, start] = useTransition();
  const typeName = (id: string) => paymentTypes.find((t) => t.id === id)?.name ?? "Sin tipo";
  const sorted = [...items].sort((a, b) => Number(b.activa) - Number(a.activa));

  return (
    <div className="vlt-mgr">
      <form action={formAction} className="vlt-mgr-form">
        <input name="name" className="vlt-input" style={{ flex: 1, minWidth: 150 }} placeholder="Nueva cuenta o tarjeta…" required />
        <select name="payment_type_id" className="vlt-input vlt-fsel" required defaultValue="">
          <option value="" disabled>Tipo de pago</option>
          {paymentTypes.map((pt) => (
            <option key={pt.id} value={pt.id}>{pt.name}</option>
          ))}
        </select>
        <Submit />
      </form>
      {state.error ? <p className="vlt-ferr">{state.error}</p> : null}
      {sorted.length === 0 ? (
        <p className="vlt-empty" style={{ padding: "14px 0", textAlign: "center" }}>Sin registros todavía.</p>
      ) : (
        <ul className="vlt-mlist">
          {sorted.map((item) => (
            <li key={item.id} className="vlt-mrow">
              <div className="vlt-mcol">
                <NameEditor id={item.id} name={item.name} activa={item.activa} renameAction={renamePaymentAccount} />
                <span className="sub">{typeName(item.payment_type_id)}</span>
                <span className="sub vlt-xlast4">Termina en <NameEditor id={item.id} name={item.last4 ?? ""} emptyLabel="sin definir" activa={item.activa} renameAction={setPaymentAccountLast4} /></span>
              </div>
              <button type="button" className={`vlt-togglebtn ${item.activa ? "active" : "inactive"}`} disabled={isPending} onClick={() => start(() => setPaymentAccountActive(item.id, !item.activa))}>
                {item.activa ? "Desactivar" : "Reactivar"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
