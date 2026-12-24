"use client";

import { useState } from "react";
import { IconPlus } from "@tabler/icons-react";
import { Iv2Modal } from "@/components/modal";
import { ExpenseForm } from "@/components/expense-form";
import { LoanForm } from "@/components/loan-form";
import { useConsumos } from "@/components/expenses/view";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

export function ConsumosHeaderActions({
  categories,
  paymentTypes,
  paymentAccounts,
  tags,
  people,
}: {
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  people: Person[];
}) {
  const { refetch } = useConsumos();
  const [openGasto, setOpenGasto] = useState(false);
  const [openPrestamo, setOpenPrestamo] = useState(false);

  return (
    <div className="vlt-hact">
      <button type="button" className="vlt-btn vlt-btn-ghost" onClick={() => setOpenPrestamo(true)}>
        <IconPlus size={16} /> Cuenta
      </button>
      <button type="button" className="vlt-btn vlt-btn-pri" onClick={() => setOpenGasto(true)}>
        <IconPlus size={16} /> Gasto
      </button>

      <Iv2Modal open={openGasto} onClose={() => setOpenGasto(false)} title="Nuevo gasto">
        <ExpenseForm
          mode="create"
          categories={categories}
          paymentTypes={paymentTypes}
          paymentAccounts={paymentAccounts}
          tags={tags}
          onSuccess={() => {
            setOpenGasto(false);
            refetch();
          }}
        />
      </Iv2Modal>

      <Iv2Modal open={openPrestamo} onClose={() => setOpenPrestamo(false)} title="Nueva cuenta">
        <LoanForm
          mode="create"
          categories={categories}
          paymentTypes={paymentTypes}
          paymentAccounts={paymentAccounts}
          tags={tags}
          people={people}
          onSuccess={() => {
            setOpenPrestamo(false);
            refetch();
          }}
        />
      </Iv2Modal>
    </div>
  );
}
