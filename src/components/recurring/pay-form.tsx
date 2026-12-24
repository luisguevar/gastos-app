"use client";

import { useState, useTransition } from "react";
import { DateField } from "@/components/ui/date-field";
import { PaymentFields } from "@/components/form-fields";
import { payRecurring } from "@/app/actions/recurring";
import type { PaymentType, PaymentAccount } from "@/lib/types";
import type { RecurringPayment } from "@/lib/queries";

export function PayForm({
  recurring,
  paymentTypes,
  paymentAccounts,
  defaultDate,
  maxDate,
  onSuccess,
}: {
  recurring: RecurringPayment;
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  defaultDate: string;
  maxDate: string;
  onSuccess: () => void;
}) {
  const [amount, setAmount] = useState(recurring.amount > 0 ? String(recurring.amount) : "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(formData: FormData) {
    const paymentTypeId = String(formData.get("payment_type_id") ?? "");
    const paymentAccountId = String(formData.get("payment_account_id") ?? "") || null;
    const expenseDate = String(formData.get("expense_date") ?? "");
    const description = String(formData.get("description") ?? "").trim() || null;
    const amt = Number(amount.replace(",", "."));
    setError(null);
    start(async () => {
      const r = await payRecurring(recurring.id, { amount: amt, expenseDate, paymentTypeId, paymentAccountId, description });
      if (r.error) {
        setError(r.error);
        return;
      }
      onSuccess();
    });
  }

  return (
    <form className="vlt-form" action={submit}>
      <div className="vlt-xf-hero">
        <span className="vlt-xf-hl">Monto</span>
        <div className="vlt-xf-amt">
          <span className="cur">S/</span>
          <input name="amount" type="number" inputMode="decimal" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
        </div>
        <DateField name="expense_date" defaultValue={defaultDate} max={maxDate} />
      </div>

      <PaymentFields paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} defaultTypeId={recurring.paymentTypeId ?? undefined} defaultAccountId={recurring.paymentAccountId} />

      <div className="vlt-fld">
        <span className="vlt-flabel">Descripción (opcional)</span>
        <input className="vlt-input" name="description" defaultValue={recurring.name} maxLength={140} />
      </div>

      <div className="vlt-xf-footer">
        {error ? <p className="vlt-ferr" style={{ margin: "0 0 8px" }}>{error}</p> : null}
        <button type="submit" className="vlt-submit" disabled={pending}>{pending ? "Registrando…" : "Registrar pago"}</button>
      </div>
    </form>
  );
}
