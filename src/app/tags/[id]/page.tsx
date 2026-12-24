import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getCategories,
  getExpenses,
  getPaymentAccounts,
  getPaymentTypes,
  getPeople,
  getTags,
} from "@/lib/queries";
import { formatCurrency } from "@/lib/format";
import { DonutChart } from "@/app/home/donut-chart";
import { ConsumosList } from "@/components/expenses/list";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

export const dynamic = "force-dynamic";

const CAT_COLORS = ["#2f6bff", "#19b6d8", "#6b73ff", "#9a6bff", "#2dd4bf", "#9fb0cc"];
const money0 = (n: number) => `S/ ${Math.round(n).toLocaleString("es-PE")}`;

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

export default async function TagDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: tag } = await supabase.from("tags").select("id,name").eq("id", id).maybeSingle();
  if (!tag) notFound();

  const [activeCategories, activePaymentTypes, activePaymentAccounts, activeTags, activePeople, expenses] =
    await Promise.all([
      getCategories(supabase, { activeOnly: true }),
      getPaymentTypes(supabase, { activeOnly: true }),
      getPaymentAccounts(supabase, { activeOnly: true }),
      getTags(supabase, { activeOnly: true }),
      getPeople(supabase, { activeOnly: true }),
      getExpenses(supabase, { tagId: id, isLoan: false }),
    ]);

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byCat = new Map<string, { name: string; total: number }>();
  for (const e of expenses) {
    const c = byCat.get(e.category_id) ?? { name: e.category_name, total: 0 };
    c.total += e.amount;
    byCat.set(e.category_id, c);
  }
  const sorted = Array.from(byCat.values()).sort((a, b) => b.total - a.total);
  const top = sorted.slice(0, 5);
  const otros = sorted.slice(5).reduce((s, c) => s + c.total, 0);
  const donaItems = [
    ...top.map((c, i) => ({ name: c.name, monto: c.total, color: CAT_COLORS[i] })),
    ...(otros > 0 ? [{ name: "Otros", monto: otros, color: CAT_COLORS[5] }] : []),
  ];
  const donaTotal = donaItems.reduce((s, c) => s + c.monto, 0) || 1;

  const usedCategories = expenses.map((e) => ({ id: e.category_id, name: e.category_name }));
  const usedPaymentTypes = expenses.map((e) => ({ id: e.payment_type_id, name: e.payment_type_name }));
  const usedPaymentAccounts = expenses.filter((e) => e.payment_account_id).map((e) => ({ id: e.payment_account_id as string, name: e.payment_account_name as string }));
  const usedTags = expenses.flatMap((e) => e.tags);

  const categoriesForForm = mergeActiveWithUsed<Category>(activeCategories, usedCategories);
  const paymentTypesForForm = mergeActiveWithUsed<PaymentType>(activePaymentTypes, usedPaymentTypes);
  const paymentAccountsForForm = mergeActiveWithUsed<PaymentAccount>(activePaymentAccounts, usedPaymentAccounts);
  const tagsForForm = mergeActiveWithUsed<Tag>(activeTags, usedTags);
  const peopleForForm = activePeople as Person[];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1080, margin: "0 auto", width: "100%" }}>
      <div>
        <a className="vlt-back" href="/tags">← Etiquetas</a>
        <div className="vlt-page-t">{tag.name}</div>
      </div>

      <section className="vlt-card">
        <div className="vlt-flabel">Total acumulado</div>
        <div className="vlt-big tnum" style={{ fontSize: 34, color: "var(--vlt-primary)", marginTop: 4 }}>{formatCurrency(total)}</div>
      </section>

      <section className="vlt-card">
        <div className="vlt-h4">Por categoría</div>
        {donaItems.length > 0 ? (
          <div className="vlt-donarow" style={{ marginTop: 8 }}>
            <DonutChart items={donaItems} total={donaTotal} centerLabel={money0(total)} />
            <div className="vlt-leg">
              {donaItems.map((c) => (
                <div className="vlt-lrow" key={c.name}>
                  <span className="vlt-d" style={{ background: c.color }} />
                  <span className="vlt-nm">{c.name}</span>
                  <span className="vlt-am tnum">{formatCurrency(c.monto)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="vlt-empty" style={{ padding: "18px 0", textAlign: "center" }}>Sin gastos con esta etiqueta todavía.</p>
        )}
      </section>

      <section className="vlt-card">
        <div className="vlt-h4" style={{ marginBottom: 8 }}>Gastos con esta etiqueta</div>
        <ConsumosList
          rows={expenses}
          categories={categoriesForForm}
          paymentTypes={paymentTypesForForm}
          paymentAccounts={paymentAccountsForForm}
          tags={tagsForForm}
          people={peopleForForm}
          emptyLabel="Sin gastos con esta etiqueta todavía."
        />
      </section>
    </div>
  );
}
