"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { addExpense, updateExpense, type ExpenseFormState } from "@/app/actions/expenses";
import { CategoryChips, PaymentFields, TagChips } from "@/components/form-fields";
import { todayInLima } from "@/lib/date";
import { MoneyHero, useMoney } from "@/components/money-hero";
import type { Currency } from "@/lib/money";
import type { Category, PaymentAccount, PaymentType, Tag } from "@/lib/types";

const initialState: ExpenseFormState = {};

function SubmitButton({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="vlt-submit" disabled={pending || disabled}>
      {pending ? "Guardando…" : label}
    </button>
  );
}

export type ExpenseFormDefaults = {
  amount: number | null;
  currency: Currency;
  exchangeRate: number | null;
  categoryId: string;
  paymentTypeId: string;
  paymentAccountId: string | null;
  description: string;
  expenseDate: string;
  tagIds: string[];
};

export function ExpenseForm({
  mode,
  expenseId,
  categories,
  paymentTypes,
  paymentAccounts,
  tags,
  defaults,
  importId,
  recurringPaymentId,
  onSuccess,
}: {
  mode: "create" | "edit";
  expenseId?: string;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  defaults?: ExpenseFormDefaults;
  importId?: string;
  recurringPaymentId?: string | null;
  onSuccess?: () => void;
}) {
  const action = mode === "edit" && expenseId ? updateExpense.bind(null, expenseId) : addExpense;
  const [state, formAction] = useFormState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);

  const money = useMoney(defaults, defaults?.expenseDate ?? todayInLima());
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    if (submittedRef.current && !state.error) {
      submittedRef.current = false;
      onSuccess?.();
    }
  }, [state, onSuccess]);

  const defaultTagIds = defaults?.tagIds ?? tags.filter((t) => t.name === "Personal").map((t) => t.id);

  return (
    <form
      ref={formRef}
      className="vlt-form"
      action={(formData) => {
        if (money.error) {
          setClientError(money.error);
          return;
        }
        const expenseDate = String(formData.get("expense_date") ?? "");
        if (expenseDate > todayInLima()) {
          setClientError("La fecha no puede ser una fecha futura.");
          return;
        }
        setClientError(null);
        submittedRef.current = true;
        formAction(formData);
        if (mode === "create" && !importId) {
          formRef.current?.reset();
          money.reset();
        }
      }}
    >
      {importId ? <input type="hidden" name="import_id" value={importId} /> : null}
      {recurringPaymentId ? <input type="hidden" name="recurring_payment_id" value={recurringPaymentId} /> : null}
      <MoneyHero money={money} />

      <CategoryChips categories={categories} defaultId={defaults?.categoryId} />

      <PaymentFields
        paymentTypes={paymentTypes}
        paymentAccounts={paymentAccounts}
        defaultTypeId={defaults?.paymentTypeId}
        defaultAccountId={defaults?.paymentAccountId}
      />

      <div className="vlt-fld">
        <span className="vlt-flabel">Descripción (opcional)</span>
        <input
          className="vlt-input"
          name="description"
          type="text"
          maxLength={140}
          defaultValue={defaults?.description ?? ""}
          placeholder="Ej. Almuerzo, pasaje, luz…"
        />
      </div>

      <TagChips allTags={tags} defaultIds={defaultTagIds} />

      <div className="vlt-xf-footer">
        {clientError ?? state.error ? <p className="vlt-ferr" style={{ margin: "0 0 8px" }}>{clientError ?? state.error}</p> : null}
        <SubmitButton label={mode === "edit" ? "Guardar cambios" : "Agregar gasto"} disabled={money.amountInvalid} />
      </div>
    </form>
  );
}
