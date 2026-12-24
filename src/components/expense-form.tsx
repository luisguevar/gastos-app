"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { addExpense, updateExpense, type ExpenseFormState } from "@/app/actions/expenses";
import { CategoryChips, PaymentFields, TagChips } from "@/components/form-fields";
import { todayInLima } from "@/lib/date";
import { DateField } from "@/components/ui/date-field";
import type { Category, PaymentAccount, PaymentType, Tag } from "@/lib/types";

const initialState: ExpenseFormState = {};

function isAmountInvalid(value: string): boolean {
  const num = Number(value.replace(",", "."));
  return value.trim() === "" || !Number.isFinite(num) || num <= 0;
}

function SubmitButton({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="vlt-submit" disabled={pending || disabled}>
      {pending ? "Guardando…" : label}
    </button>
  );
}

export type ExpenseFormDefaults = {
  amount: number;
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
  onSuccess,
}: {
  mode: "create" | "edit";
  expenseId?: string;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  defaults?: ExpenseFormDefaults;
  onSuccess?: () => void;
}) {
  const action = mode === "edit" && expenseId ? updateExpense.bind(null, expenseId) : addExpense;
  const [state, formAction] = useFormState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);

  const [amount, setAmount] = useState(defaults?.amount !== undefined ? String(defaults.amount) : "");
  const [amountTouched, setAmountTouched] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const amountInvalid = isAmountInvalid(amount);
  const amountErrorMessage = amountTouched && amountInvalid ? "El monto debe ser mayor a cero." : null;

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
        setAmountTouched(true);
        if (isAmountInvalid(amount)) {
          setClientError("El monto debe ser mayor a cero.");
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
        if (mode === "create") {
          formRef.current?.reset();
          setAmount("");
          setAmountTouched(false);
        }
      }}
    >
      <div className="vlt-xf-hero">
        <span className="vlt-xf-hl">Monto</span>
        <div className="vlt-xf-amt">
          <span className="cur">S/</span>
          <input
            name="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => setAmountTouched(true)}
            placeholder="0.00"
          />
        </div>
        <DateField name="expense_date" defaultValue={defaults?.expenseDate ?? todayInLima()} max={todayInLima()} />
        {amountErrorMessage ? <span className="vlt-ferr" style={{ display: "block", marginTop: 8 }}>{amountErrorMessage}</span> : null}
      </div>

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
        <SubmitButton label={mode === "edit" ? "Guardar cambios" : "Agregar gasto"} disabled={amountInvalid} />
      </div>
    </form>
  );
}
