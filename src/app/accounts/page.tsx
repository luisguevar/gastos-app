import { createClient } from "@/lib/supabase/server";
import { getCategories, getExpenses, getPaymentAccounts, getPaymentTypes, getPeople, getTags } from "@/lib/queries";
import { formatCurrency, formatDate } from "@/lib/format";
import { todayInLima } from "@/lib/date";
import { NuevaCuentaButton } from "@/components/accounts/new-account";

export const dynamic = "force-dynamic";

type P = { id: string; name: string; total: number; pend: number; count: number; last: string };

export default async function CuentasPage() {
  const supabase = await createClient();

  const [loans, categories, paymentTypes, paymentAccounts, tags, people] = await Promise.all([
    getExpenses(supabase, { isLoan: true }),
    getCategories(supabase, { activeOnly: true }),
    getPaymentTypes(supabase, { activeOnly: true }),
    getPaymentAccounts(supabase, { activeOnly: true }),
    getTags(supabase, { activeOnly: true }),
    getPeople(supabase, { activeOnly: true }),
  ]);

  // Corte: 2 meses antes de hoy. Inactiva = último movimiento más antiguo que esto.
  const today = todayInLima();
  const [ty, tm, td] = today.split("-").map(Number);
  let cy = ty;
  let cm = tm - 2;
  while (cm <= 0) {
    cm += 12;
    cy -= 1;
  }
  const cutoff = `${cy}-${String(cm).padStart(2, "0")}-${String(td).padStart(2, "0")}`;

  const byPerson = new Map<string, P>();
  for (const e of loans) {
    const id = e.loan_person_id ?? "sin";
    const cur = byPerson.get(id) ?? { id, name: e.loan_person_name ?? "Sin persona", total: 0, pend: 0, count: 0, last: "" };
    cur.total += e.amount;
    if (!e.loan_paid) cur.pend += e.amount;
    cur.count += 1;
    if (e.expense_date > cur.last) cur.last = e.expense_date;
    byPerson.set(id, cur);
  }
  const all = Array.from(byPerson.values());
  const byActivity = (a: P, b: P) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || b.pend - a.pend;

  // Activas: te deben, o tuvieron movimiento en los últimos 2 meses.
  // Archivadas: saldadas (no te deben) y sin actividad hace +2 meses.
  const activas = all.filter((p) => p.pend > 0 || p.last >= cutoff).sort(byActivity);
  const archivadas = all.filter((p) => p.pend === 0 && p.last < cutoff).sort(byActivity);

  const totalPend = all.reduce((s, p) => s + p.pend, 0);
  const personasPend = all.filter((p) => p.pend > 0).length;

  const card = (p: P, arch: boolean) => (
    <a className={`vlt-personcard${arch ? " arch" : ""}`} key={p.id} href={`/accounts/${p.id}`}>
      <span className="vlt-acc-av">{p.name.slice(0, 1).toUpperCase()}</span>
      <span className="vlt-acc-nm">
        {p.name}
        <small>
          {arch ? "Saldada" : `${p.count} ${p.count === 1 ? "mov" : "mov"}`}
          {p.last ? ` · últ. ${formatDate(p.last)}` : ""}
        </small>
      </span>
      <span className="amt">
        {p.pend > 0 ? (
          <>
            <b className="tnum">{formatCurrency(p.pend)}</b>
            <small>de {formatCurrency(p.total)}</small>
          </>
        ) : (
          <>
            <b className="paid tnum">{formatCurrency(p.total)}</b>
            <small>al día</small>
          </>
        )}
      </span>
    </a>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1080, margin: "0 auto", width: "100%" }}>
      <div className="vlt-page-head">
        <div>
          <div className="vlt-page-t">Cuentas</div>
          <div className="vlt-page-sub">Lo que te deben, por persona · ordenadas por actividad</div>
        </div>
        <NuevaCuentaButton categories={categories} paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} tags={tags} people={people} />
      </div>

      <section className="vlt-card">
        <div className="vlt-sumrow">
          <div className="vlt-sumi bad">
            <small>Por cobrar</small>
            <b className="tnum">{formatCurrency(totalPend)}</b>
          </div>
          <div className="vlt-sumi">
            <small>Personas con deuda</small>
            <b className="tnum">{personasPend}</b>
          </div>
          <div className="vlt-sumi">
            <small>Activas / archivadas</small>
            <b className="tnum">{activas.length} / {archivadas.length}</b>
          </div>
        </div>
      </section>

      {all.length === 0 ? (
        <section className="vlt-card">
          <p className="vlt-empty" style={{ padding: "24px 0", textAlign: "center" }}>
            Aún no registras cuentas. Usa “Nueva cuenta” o el botón + para empezar.
          </p>
        </section>
      ) : (
        <>
          {activas.length > 0 ? (
            <div className="vlt-persongrid">{activas.map((p) => card(p, false))}</div>
          ) : (
            <section className="vlt-card">
              <p className="vlt-empty" style={{ padding: "18px 0", textAlign: "center" }}>
                No tienes cuentas activas. Todo saldado 🎉
              </p>
            </section>
          )}

          {archivadas.length > 0 ? (
            <details className="vlt-archsec">
              <summary className="vlt-archsum">
                Archivadas · saldadas sin actividad hace +2 meses ({archivadas.length})
                <span className="chev">▾</span>
              </summary>
              <div className="vlt-persongrid" style={{ marginTop: 10 }}>{archivadas.map((p) => card(p, true))}</div>
            </details>
          ) : null}
        </>
      )}
    </div>
  );
}
