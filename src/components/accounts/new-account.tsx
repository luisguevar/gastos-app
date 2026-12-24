"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconPlus } from "@tabler/icons-react";
import { Iv2Modal } from "@/components/modal";
import { LoanForm } from "@/components/loan-form";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

export function NuevaCuentaButton({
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
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="vlt-btn vlt-btn-pri" onClick={() => setOpen(true)}>
        <IconPlus size={16} /> Nueva cuenta
      </button>
      <Iv2Modal open={open} onClose={() => setOpen(false)} title="Nueva cuenta">
        <LoanForm
          mode="create"
          categories={categories}
          paymentTypes={paymentTypes}
          paymentAccounts={paymentAccounts}
          tags={tags}
          people={people}
          onSuccess={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      </Iv2Modal>
    </>
  );
}
