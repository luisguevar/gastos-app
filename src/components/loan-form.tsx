"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { addLoan, updateLoan, type LoanFormState } from "@/app/actions/loans";
import { CategoryChips, PaymentFields, TagChips, PersonChips } from "@/components/form-fields";
import { todayInLima } from "@/lib/date";
import { MoneyHero, useMoney } from "@/components/money-hero";
import type { Currency } from "@/lib/money";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

const initialState: LoanFormState = {};

function SubmitButton({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="vlt-submit" disabled={pending || disabled}>
      {pending ? "Guardando…" : label}
    </button>
  );
}

export type LoanFormDefaults = {
  amount: number | null;
  currency: Currency;
  exchangeRate: number | null;
  categoryId: string;
  paymentTypeId: string;
  paymentAccountId: string | null;
  description: string;
  expenseDate: string;
  tagIds: string[];
  personId: string | null;
  paid: boolean;
};

export function LoanForm({
  mode,
  loanId,
  categories,
  paymentTypes,
  paymentAccounts,
  tags,
  people,
  defaults,
  importId,
  onSuccess,
}: {
  mode: "create" | "edit";
  loanId?: string;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  people: Person[];
  defaults?: LoanFormDefaults;
  importId?: string;
  onSuccess?: () => void;
}) {
  const action = mode === "edit" && loanId ? updateLoan.bind(null, loanId) : addLoan;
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
      <MoneyHero money={money} />

      <PersonChips allPeople={people} defaultId={defaults?.personId ?? null} />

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
          placeholder="Ej. Adelanto, emergencia…"
        />
      </div>

      <TagChips allTags={tags} defaultIds={defaults?.tagIds ?? []} />

      <label className="vlt-xf-switch">
        <span className="lab">
          <b>Ya me lo pagó</b>
          <small>Márcalo si la cuenta ya fue saldada</small>
        </span>
        <input className="vlt-xf-check" name="loan_paid" type="checkbox" defaultChecked={defaults?.paid ?? false} />
        <span className="vlt-xf-toggle" aria-hidden="true" />
      </label>

      <div className="vlt-xf-footer">
        {clientError ?? state.error ? <p className="vlt-ferr" style={{ margin: "0 0 8px" }}>{clientError ?? state.error}</p> : null}
        <SubmitButton label={mode === "edit" ? "Guardar cambios" : "Registrar cuenta"} disabled={money.amountInvalid} />
      </div>
    </form>
  );
}
