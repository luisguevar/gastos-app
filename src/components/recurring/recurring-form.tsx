"use client";

import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { createRecurring, updateRecurring, deleteRecurring, type RecurringFormState } from "@/app/actions/recurring";
import { CategoryChips, PaymentFields } from "@/components/form-fields";
import { todayInLima } from "@/lib/date";
import type { Category, PaymentType, PaymentAccount } from "@/lib/types";

const initial: RecurringFormState = {};

function SubmitBtn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="vlt-submit" disabled={pending}>{pending ? "Guardando…" : label}</button>;
}

export type RecurringDefaults = {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  paymentTypeId: string | null;
  paymentAccountId: string | null;
  dueDay: number | null;
  startMonth: string | null;
};

export function RecurringForm({
  mode,
  defaults,
  categories,
  paymentTypes,
  paymentAccounts,
  onSuccess,
}: {
  mode: "create" | "edit";
  defaults?: RecurringDefaults;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  onSuccess: () => void;
}) {
  const action = mode === "edit" && defaults ? updateRecurring.bind(null, defaults.id) : createRecurring;
  const [state, formAction] = useFormState(action, initial);
  const submitted = useRef(false);
  useEffect(() => {
    if (submitted.current && !state.error) {
      submitted.current = false;
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form className="vlt-form" action={(fd) => { submitted.current = true; formAction(fd); }}>
      <div className="vlt-fld">
        <span className="vlt-flabel">Nombre</span>
        <input className="vlt-input" name="name" defaultValue={defaults?.name ?? ""} placeholder="Ej. Spotify, Internet, Casa…" maxLength={60} required />
      </div>

      <div className="vlt-frow">
        <div className="vlt-fld">
          <span className="vlt-flabel">Monto esperado</span>
          <div className="vlt-amount">
            <span className="cur">S/</span>
            <input name="amount" type="number" inputMode="decimal" step="0.01" min="0" defaultValue={defaults ? String(defaults.amount) : ""} placeholder="0.00" required />
          </div>
        </div>
        <div className="vlt-fld">
          <span className="vlt-flabel">Día de pago (opcional)</span>
          <input className="vlt-input tnum" name="due_day" type="number" min="1" max="31" defaultValue={defaults?.dueDay != null ? String(defaults.dueDay) : ""} placeholder="Ej. 5" />
        </div>
      </div>

      <div className="vlt-fld">
        <span className="vlt-flabel">Mes de inicio</span>
        <input className="vlt-input" type="month" name="start_month" defaultValue={defaults?.startMonth ? defaults.startMonth.slice(0, 7) : todayInLima().slice(0, 7)} max={todayInLima().slice(0, 7)} style={{ colorScheme: "light" }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--vlt-faint)" }}>Desde qué mes aplica (para registrar meses anteriores).</span>
      </div>

      <CategoryChips categories={categories} defaultId={defaults?.categoryId} />
      <PaymentFields paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} defaultTypeId={defaults?.paymentTypeId ?? undefined} defaultAccountId={defaults?.paymentAccountId} />

      {state.error ? <p className="vlt-ferr">{state.error}</p> : null}

      <SubmitBtn label={mode === "edit" ? "Guardar cambios" : "Agregar fijo"} />

      {mode === "edit" && defaults ? (
        <button
          type="button"
          onClick={async () => { await deleteRecurring(defaults.id); onSuccess(); }}
          style={{ border: 0, background: "none", color: "#dc2626", font: "inherit", fontSize: 13, fontWeight: 800, cursor: "pointer", padding: 8, textDecoration: "underline" }}
        >
          Eliminar este fijo
        </button>
      ) : null}
    </form>
  );
}
