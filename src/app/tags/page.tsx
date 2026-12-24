import { createClient } from "@/lib/supabase/server";
import { getExpenses, getTags } from "@/lib/queries";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EtiquetasPage() {
  const supabase = await createClient();

  const [tags, expenses] = await Promise.all([
    getTags(supabase, { activeOnly: true }),
    getExpenses(supabase, {}),
  ]);

  const totals = new Map<string, { total: number; count: number }>();
  for (const e of expenses) {
    for (const t of e.tags) {
      const cur = totals.get(t.id) ?? { total: 0, count: 0 };
      cur.total += e.amount;
      cur.count += 1;
      totals.set(t.id, cur);
    }
  }

  const items = tags
    .map((t) => ({ id: t.id, name: t.name, total: totals.get(t.id)?.total ?? 0, count: totals.get(t.id)?.count ?? 0 }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1080, margin: "0 auto", width: "100%" }}>
      <div className="vlt-page-head">
        <div>
          <div className="vlt-page-t">Etiquetas</div>
          <div className="vlt-page-sub">Cuánto has movido con cada etiqueta</div>
        </div>
      </div>

      {items.length === 0 ? (
        <section className="vlt-card">
          <p className="vlt-empty" style={{ padding: "24px 0", textAlign: "center" }}>
            Aún no tienes etiquetas. Créalas al registrar un consumo.
          </p>
        </section>
      ) : (
        <div className="vlt-taggrid">
          {items.map((t) => (
            <a className="vlt-tagcard" key={t.id} href={`/tags/${t.id}`}>
              <span className="nm">{t.name}</span>
              <span className="am tnum">{formatCurrency(t.total)}</span>
              <span className="ct">{t.count} {t.count === 1 ? "movimiento" : "movimientos"}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
