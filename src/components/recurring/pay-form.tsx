"use client";

import { useState, useTransition } from "react";
import { MoneyHero, useMoney } from "@/components/money-hero";
import { PaymentFields } from "@/components/form-fields";
import { payRecurring } from "@/app/actions/recurring";
import { parseDecimal } from "@/lib/money";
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
  const money = useMoney({ amount: recurring.amount }, defaultDate);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(formData: FormData) {
    const paymentTypeId = String(formData.get("payment_type_id") ?? "");
    const paymentAccountId = String(formData.get("payment_account_id") ?? "") || null;
    const expenseDate = String(formData.get("expense_date") ?? "");
    const description = String(formData.get("description") ?? "").trim() || null;
    if (money.error) {
      setError(money.error);
      return;
    }
    setError(null);
    start(async () => {
      const r = await payRecurring(recurring.id, { amount: parseDecimal(money.amount), currency: money.currency, exchangeRate: money.currency === "USD" ? parseDecimal(money.rate) : null, expenseDate, paymentTypeId, paymentAccountId, description });
      if (r.error) {
        setError(r.error);
        return;
      }
      onSuccess();
    });
  }

  return (
    <form className="vlt-form" action={submit}>
      <MoneyHero money={money} maxDate={maxDate} />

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
