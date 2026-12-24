import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategories, getExpenses, getPaymentAccounts, getPaymentTypes, getPeople, getTags } from "@/lib/queries";
import { formatCurrency } from "@/lib/format";
import { ConsumosList } from "@/components/expenses/list";
import { NuevaCuentaButton } from "@/components/accounts/new-account";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

export const dynamic = "force-dynamic";

function mergeActiveWithUsed<T extends { id: string; name: string }>(
  active: T[],
  used: { id: string; name: string }[]
): T[] {
  const ids = new Set(active.map((a) => a.id));
  const merged = [...active];
  for (const u of used) {
    if (u.id && !ids.has(u.id)) {
      merged.push({ ...u, activa: false } as unknown as T);
      ids.add(u.id);
    }
  }
  return merged;
}

export default async function CuentaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [loans, activeCategories, activePaymentTypes, activePaymentAccounts, activeTags, allPeople] =
    await Promise.all([
      getExpenses(supabase, { isLoan: true, personId: id }),
      getCategories(supabase, { activeOnly: true }),
      getPaymentTypes(supabase, { activeOnly: true }),
      getPaymentAccounts(supabase, { activeOnly: true }),
      getTags(supabase, { activeOnly: true }),
      getPeople(supabase),
    ]);

  const person = allPeople.find((p) => p.id === id);
  const name = person?.name ?? loans[0]?.loan_person_name ?? null;
  if (!name && loans.length === 0) notFound();

  const total = loans.reduce((s, e) => s + e.amount, 0);
  const pend = loans.reduce((s, e) => s + (e.loan_paid ? 0 : e.amount), 0);
  const pagado = total - pend;

  const usedCategories = loans.map((e) => ({ id: e.category_id, name: e.category_name }));
  const usedPaymentTypes = loans.map((e) => ({ id: e.payment_type_id, name: e.payment_type_name }));
  const usedPaymentAccounts = loans.filter((e) => e.payment_account_id).map((e) => ({ id: e.payment_account_id as string, name: e.payment_account_name as string }));
  const usedTags = loans.flatMap((e) => e.tags);

  const categoriesForForm = mergeActiveWithUsed<Category>(activeCategories, usedCategories);
  const paymentTypesForForm = mergeActiveWithUsed<PaymentType>(activePaymentTypes, usedPaymentTypes);
  const paymentAccountsForForm = mergeActiveWithUsed<PaymentAccount>(activePaymentAccounts, usedPaymentAccounts);
  const tagsForForm = mergeActiveWithUsed<Tag>(activeTags, usedTags);
  const peopleForForm = allPeople.filter((p) => p.activa) as Person[];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1080, margin: "0 auto", width: "100%" }}>
      <div className="vlt-page-head">
        <div>
          <a className="vlt-back" href="/accounts">← Cuentas</a>
          <div className="vlt-page-t">{name ?? "—"}</div>
        </div>
        <NuevaCuentaButton categories={categoriesForForm} paymentTypes={paymentTypesForForm} paymentAccounts={paymentAccountsForForm} tags={tagsForForm} people={peopleForForm} />
      </div>

      <section className="vlt-card">
        <div className="vlt-sumrow">
          <div className="vlt-sumi bad">
            <small>Por cobrar</small>
            <b className="tnum">{formatCurrency(pend)}</b>
          </div>
          <div className="vlt-sumi good">
            <small>Pagado</small>
            <b className="tnum">{formatCurrency(pagado)}</b>
          </div>
          <div className="vlt-sumi">
            <small>Total prestado</small>
            <b className="tnum">{formatCurrency(total)}</b>
          </div>
        </div>
      </section>

      <section className="vlt-card">
        <div className="vlt-h4" style={{ marginBottom: 8 }}>Movimientos</div>
        <ConsumosList
          rows={loans}
          categories={categoriesForForm}
          paymentTypes={paymentTypesForForm}
          paymentAccounts={paymentAccountsForForm}
          tags={tagsForForm}
          people={peopleForForm}
          emptyLabel="Sin movimientos con esta persona."
        />
      </section>
    </div>
  );
}
