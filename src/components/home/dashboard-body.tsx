"use client";

import { useState } from "react";
import {
  IconTrendingUp,
  IconTrendingDown,
  IconChevronDown,
  IconCalendar,
  IconBell,
  IconX,
} from "@tabler/icons-react";
import { formatCurrency, formatUsd } from "@/lib/format";
import { iconByKey } from "@/lib/category-icons";
import { iconForPaymentType } from "@/lib/payment-icons";
import { money0 } from "@/app/home/filter-ui";
import { HomeConsumosList } from "@/components/home/consumos-list";
import { AccountsReceivable } from "@/components/home/accounts-receivable";
import { BudgetExplorer } from "@/components/home/budget-explorer";
import { PeriodoMenu } from "@/app/home/period-menu";
import { DonutChart } from "@/app/home/donut-chart";
import { CategoryExplorer } from "@/app/home/category-explorer";
import { MonthExplorer } from "@/app/home/month-explorer";
import { AccountsExplorer } from "@/app/home/accounts-explorer";
import { ConsumosExplorer } from "@/app/home/expenses-explorer";
import { loadDashboard } from "@/app/actions/dashboard";
import { PAGE_SIZE, CUENTAS_PAGE, type DashboardData, type DashboardParams, type ModalData, type Tipo } from "@/lib/dashboard-types";

const MES_CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MES_INICIAL = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

export function DashboardBody({ initial, modal }: { initial: DashboardData; modal: ModalData }) {
  const [d, setD] = useState<DashboardData>(initial);
  const [pending, setPending] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const m = modal;

  function syncUrl(p: DashboardData) {
    const qs = new URLSearchParams();
    if (p.rango === "custom" && p.desde && p.hasta) {
      qs.set("rango", "custom");
      qs.set("desde", p.desde);
      qs.set("hasta", p.hasta);
    } else {
      qs.set("rango", p.rango);
    }
    qs.set("tipo", p.tipo);
    window.history.replaceState(null, "", `?${qs.toString()}`);
  }

  async function reload(params: DashboardParams) {
    setPending(true);
    try {
      const res = await loadDashboard(params);
      setD(res);
      syncUrl(res);
    } finally {
      setPending(false);
    }
  }

  const onTipo = (t: Tipo) => {
    if (t !== d.tipo) reload({ tipo: t, rango: d.rango, desde: d.desde, hasta: d.hasta });
  };
  const onPick = (q: { rango: string; desde?: string; hasta?: string }) => {
    setPeriodOpen(false);
    reload({ tipo: d.tipo, rango: q.rango, desde: q.desde, hasta: q.hasta });
  };

  const renderBudgetBar = (r: { id: string; name: string; icon: string | null; spent: number; budget: number }) => {
    const used = r.budget > 0 ? Math.round((r.spent / r.budget) * 100) : 0;
    const tone = used <= 80 ? "g" : used <= 100 ? "a" : "r";
    const Icon = iconByKey(r.icon);
    return (
      <div className={`vlt-bcat ${tone}`} key={r.id}>
        <div className="vlt-ci"><Icon size={18} stroke={1.75} /></div>
        <div className="vlt-bcatb">
          <div className="vlt-bcatl">
            <span className="vlt-bcatn">{r.name}</span>
            <span className="vlt-bcata"><b>{formatCurrency(r.spent)}</b> de {formatCurrency(r.budget)}</span>
          </div>
          <div className="vlt-track"><span style={{ width: `${Math.min(100, used)}%` }} /></div>
        </div>
        <div className="vlt-bpct">{used}%</div>
      </div>
    );
  };

  const renderLegRow = (c: { name: string; monto: number; color: string }) => (
    <div className="vlt-lrow" key={c.name}>
      <span className="vlt-d" style={{ background: c.color }} />
      <span className="vlt-nm">{c.name}</span>
      <span className="vlt-am tnum">{formatCurrency(c.monto)} <small className="vlt-legpct">{Math.round((c.monto / d.donaTotal) * 100)}%</small></span>
    </div>
  );

  return (
    <div className={`vlt${pending ? " vlt-loading" : ""}`}>
      {/* hero */}
      <section className="vlt-herobox">
        <div className="vlt-hbar">
          <div className="vlt-hi">Hola<b>Luis</b></div>
          <div className="vlt-controls">
            <div className="vlt-seg vlt-tipo">
              <button type="button" className={d.tipo === "personal" ? "on" : undefined} onClick={() => onTipo("personal")}>Personal</button>
              <button type="button" className={d.tipo === "cuentas" ? "on" : undefined} onClick={() => onTipo("cuentas")}>Cuentas</button>
            </div>
            <details className="vlt-dd" open={periodOpen} onToggle={(e) => setPeriodOpen((e.currentTarget as HTMLDetailsElement).open)}>
              <summary className="vlt-ctl"><span className="lead"><IconCalendar size={15} stroke={1.75} /></span>{d.chipLabel}<span className="chev"><IconChevronDown size={14} stroke={1.75} /></span></summary>
              <PeriodoMenu rango={d.rango} tipo={d.tipo} desde={d.desde} hasta={d.hasta} today={d.today} onPick={onPick} />
            </details>
            <details className="vlt-belldd">
              <summary className="vlt-bell" aria-label={d.pendingImports > 0 ? `Notificaciones: ${d.pendingImports} por confirmar` : "Notificaciones"}>
                <IconBell size={18} stroke={1.75} />
                {d.pendingImports > 0 ? <span className="vlt-xbadge vlt-xbellbadge">{d.pendingImports}</span> : null}
              </summary>
              <div className="vlt-bellpop">
                <div className="t">Notificaciones</div>
                {d.pendingImports > 0 ? (
                  <>
                    <p>Detectamos {d.pendingImports} {d.pendingImports === 1 ? "gasto" : "gastos"} en tu correo.</p>
                    <a className="vlt-btn vlt-btn-pri vlt-xbellgo" href="/inbox">Revisar y confirmar</a>
                  </>
                ) : (
                  <p>Estás al día. No hay gastos por confirmar.</p>
                )}
              </div>
            </details>
          </div>
        </div>
        <div className="vlt-herorow">
          <article className="vlt-hero">
            <div className="vlt-lab">{d.heroLabel}</div>
            <div className="vlt-big tnum">{money0(d.heroTotal)}</div>
            <div className="vlt-meta">
              {d.deltaTotal !== null && (
                <span className="vlt-pill">
                  {d.deltaTotal >= 0 ? <IconTrendingUp size={14} /> : <IconTrendingDown size={14} />}
                  {d.deltaTotal >= 0 ? "+" : ""}{d.deltaTotal}%
                </span>
              )}
              {d.metaTotal}
            </div>
          </article>

          <article className="vlt-hero alt">
            <div className="vlt-lab">Consumo en dólares</div>
            <div className="vlt-big tnum">{formatUsd(d.usd.total)}</div>
            <div className="vlt-meta">
              {d.usd.count > 0 ? (
                <>
                  <span className="vlt-pill">{d.usd.count} {d.usd.count === 1 ? "consumo" : "consumos"}</span>
                  {formatCurrency(d.usd.soles)} incluidos en el total
                </>
              ) : "Sin consumos en dólares en este periodo"}
            </div>
          </article>
        </div>
        <div className="vlt-dots"><i className="on" /><i /></div>
      </section>

      <input type="radio" name="vlttab" id="vlt-res" className="vlt-tabr" defaultChecked />
      <input type="radio" name="vlttab" id="vlt-mov" className="vlt-tabr" />
      <div className="vlt-tabs">
        <label htmlFor="vlt-res">Resumen</label>
        <label htmlFor="vlt-mov">Movimientos</label>
      </div>

      {/* dona por categoría */}
      <section className="vlt-card vlt-dona-card vlt-resumen">
        <div className="vlt-h4">{d.conceptLabel} por categoría</div>
        <div className="vlt-sub">{d.chipLabel} · {formatCurrency(d.heroTotal)}</div>
        <div className="vlt-donarow">
          {d.donaItems.length > 0 ? (
            <DonutChart items={d.donaItems} total={d.donaTotal} centerLabel={money0(d.heroTotal)} />
          ) : (
            <div className="vlt-dona" style={{ background: "var(--vlt-track)" }}>
              <b>{money0(0)}<small>total</small></b>
            </div>
          )}
          <div className="vlt-leg">
            {d.donaItems.length === 0 && <div className="vlt-empty">Sin gastos en este periodo</div>}
            {d.donaItems.slice(0, 6).map(renderLegRow)}
            {d.donaItems.length > 0 && (
              <label className="vlt-vermas" htmlFor="category-modal">Ver más</label>
            )}
          </div>
        </div>
      </section>

      {/* presupuesto del mes (solo personal) */}
      {d.tipo === "personal" && (
      <section className="vlt-card vlt-presup-card vlt-resumen">
        <div className="vlt-h4">Presupuesto del mes</div>
        <div className="vlt-sub">
          {d.budgetTotal > 0
            ? `Gastado ${formatCurrency(d.monthPersonalSpend)} de ${formatCurrency(d.budgetTotal)} · ${d.pctUsed}%`
            : "Sin presupuesto definido"}
        </div>
        {d.budgetTotal > 0 ? (
          <div style={{ marginTop: "8px" }}>
            {d.budgetRowsAll.length === 0 && (
              <div className="vlt-empty" style={{ padding: "4px 0" }}>Define porcentajes por categoría en Presupuestos.</div>
            )}
            {d.budgetRowsAll.slice(0, 4).map(renderBudgetBar)}
            {d.budgetRowsAll.length > 3 && (
              <label className="vlt-vermas" htmlFor="budget-modal">Ver más ({d.budgetRowsAll.length})</label>
            )}
          </div>
        ) : (
          <div className="vlt-empty" style={{ padding: "8px 0" }}>Aún no defines un presupuesto. <a className="vlt-see" href="/budgets">Crear</a></div>
        )}
      </section>
      )}

      {/* gasto por mes */}
      <section className="vlt-card vlt-bars-card vlt-resumen">
        <div className="vlt-h4">{d.conceptLabel} por mes<span className="vlt-see">{d.year}</span></div>
        <div className="vlt-sub">Todo el año · comparativo mensual</div>
        <div className="vlt-bars">
          {d.byMonth.map((v, i) => (
            <div className={`vlt-bcol${i === d.mesIdx ? " on" : ""}`} key={i}>
              <span className="vlt-tip">{MES_CORTO[i]} · {formatCurrency(v)}</span>
              <div className={`vlt-bk${i === d.mesIdx ? " on" : ""}`} style={{ height: `${Math.max(4, (v / d.maxMonth) * 100)}%` }} />
              <div className="vlt-bm">{MES_INICIAL[i]}</div>
            </div>
          ))}
        </div>
        <label className="vlt-vermas" htmlFor="month-modal">Ver más</label>
      </section>

      {/* medios de pago (personal) / estado de cuentas (cuentas) */}
      {d.tipo === "personal" ? (
      <section className="vlt-card vlt-pay-card vlt-resumen">
        <div className="vlt-h4">Medios de pago</div>
        <div className="vlt-sub">{d.chipLabel} · {formatCurrency(d.payTotal)}</div>
        <div className="vlt-paylist">
          {d.payTop.length === 0 && <div className="vlt-empty" style={{ padding: "10px 0" }}>Sin movimientos en este periodo</div>}
          {d.payTop.map((pm) => {
            const PayIcon = iconForPaymentType(pm.name);
            return (
              <div className="vlt-payrow" key={pm.name}>
                <div className="vlt-ci"><PayIcon size={17} stroke={1.8} /></div>
                <div className="vlt-payb">
                  <div className="vlt-payhead"><span className="vlt-payname">{pm.name}</span><b className="tnum">{formatCurrency(pm.monto)}</b></div>
                  <div className="vlt-track"><span style={{ width: `${(pm.monto / d.payMax) * 100}%`, backgroundImage: "linear-gradient(90deg,var(--vlt-g1),var(--vlt-g2))" }} /></div>
                  {pm.accounts.length > 0 && (
                    <div className="vlt-paysub">
                      {pm.accounts.map((ac) => (
                        <div className="vlt-paysubrow" key={ac.name}><span>{ac.name}</span><span className="tnum">{formatCurrency(ac.monto)}</span></div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      ) : (
      <section className="vlt-card vlt-pay-card vlt-resumen">
        <div className="vlt-h4">Estado de cuentas</div>
        <div className="vlt-sub">{d.chipLabel} · {formatCurrency(d.estTotal)} prestado</div>
        <div className="vlt-estlist">
          {d.estTotal === 0 ? (
            <div className="vlt-empty" style={{ padding: "10px 0" }}>Sin cuentas en este periodo</div>
          ) : (
            <>
              <div className="vlt-estrow">
                <div className="vlt-payhead"><span className="vlt-payname">Por cobrar</span><b className="tnum">{formatCurrency(d.estPend)}</b></div>
                <div className="vlt-track"><span style={{ width: `${(d.estPend / d.estMax) * 100}%`, backgroundImage: "linear-gradient(90deg,#f87171,#dc2626)" }} /></div>
              </div>
              <div className="vlt-estrow">
                <div className="vlt-payhead"><span className="vlt-payname">Cobrado</span><b className="tnum">{formatCurrency(d.estPaid)}</b></div>
                <div className="vlt-track"><span style={{ width: `${(d.estPaid / d.estMax) * 100}%`, backgroundImage: "linear-gradient(90deg,#22c55e,#16a34a)" }} /></div>
              </div>
            </>
          )}
        </div>
      </section>
      )}

      {/* cuentas por cobrar (solo cuentas) */}
      {d.tipo === "cuentas" && (
      <section className="vlt-card vlt-cuentas-card vlt-resumen">
        <div className="vlt-h4">Cuentas por cobrar</div>
        <div className="vlt-sub">
          {d.porCobrar > 0
            ? `${formatCurrency(d.porCobrar)} · ${d.personasCount} ${d.personasCount === 1 ? "persona" : "personas"}`
            : "Nadie te debe ahora"}
        </div>
        <AccountsReceivable key={`${d.tipo}-${d.allDebtors.length}`} debtors={d.allDebtors} pageSize={CUENTAS_PAGE} />
        <label className="vlt-vermas" htmlFor="accounts-modal">Ver más</label>
      </section>
      )}

      {/* listado reactivo */}
      <section className="vlt-card vlt-list-card">
        <div className="vlt-h4">Consumos</div>
        <HomeConsumosList
          key={`${d.tipo}-${d.from}-${d.to}`}
          filters={{ dateFrom: d.from, dateTo: d.to, isLoan: d.tipo === "cuentas" }}
          pageSize={PAGE_SIZE}
          initialRows={d.listed.expenses}
          initialTotal={d.listed.total}
        />
        <label className="vlt-vermas" htmlFor="consumos-modal">Ver más</label>
      </section>

      {/* pagos fijos del mes (solo personal) */}
      {d.tipo === "personal" && d.recurring.count > 0 && (
      <section className="vlt-card vlt-rec-card vlt-resumen">
        <div className="vlt-h4">Pagos fijos<a className="vlt-see" href="/recurring">Ver todos</a></div>
        <div className="vlt-sub">{d.recurring.paidCount} de {d.recurring.count} pagados · {formatCurrency(d.recurring.comprometido)}</div>
        {d.recurring.pendientes.length > 0 ? (
          <div style={{ marginTop: "8px" }}>
            {d.recurring.pendientes.map((p) => {
              const Icon = iconByKey(p.icon);
              return (
                <div className="vlt-mv" key={p.id}>
                  <div className="vlt-ci"><Icon size={18} stroke={1.9} /></div>
                  <div className="vlt-t"><b>{p.name}</b><small>{p.dueDay != null ? `vence el ${p.dueDay}` : "sin fecha"}</small></div>
                  <div className="vlt-m tnum">{formatCurrency(p.amount)}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="vlt-empty" style={{ padding: "14px 0" }}>Todo pagado este mes.</div>
        )}
      </section>
      )}

      {/* modal: gasto por categoría */}
      <input type="checkbox" id="category-modal" className="vlt-mtoggle" />
      <div className="vlt-modal vlt-category-modal" role="dialog" aria-modal="true" aria-label="Gasto por categoría">
        <label className="vlt-modal-bg" htmlFor="category-modal" aria-label="Cerrar" />
        <div className="vlt-modal-card">
          <div className="vlt-modal-head">
            <div>
              <div className="vlt-modal-t">Gasto por categoría</div>
              <div className="vlt-sub">Explora por fecha, tipo, medio o etiqueta</div>
            </div>
            <label className="vlt-modal-x" htmlFor="category-modal" aria-label="Cerrar"><IconX size={18} /></label>
          </div>
          <div className="vlt-modal-body">
            <CategoryExplorer key={`${d.from}-${d.to}`} rows={m.explorerRows} paymentTypes={m.explorerPaymentTypes} tags={m.explorerTags} defaultFrom={d.from} defaultTo={d.to} />
          </div>
        </div>
      </div>

      {/* modal: consumos filtrables */}
      <input type="checkbox" id="consumos-modal" className="vlt-mtoggle" />
      <div className="vlt-modal vlt-consumos-modal" role="dialog" aria-modal="true" aria-label="Consumos">
        <label className="vlt-modal-bg" htmlFor="consumos-modal" aria-label="Cerrar" />
        <div className="vlt-modal-card">
          <div className="vlt-modal-head">
            <div>
              <div className="vlt-modal-t">Consumos</div>
              <div className="vlt-sub">Filtra por fecha, tipo, medio o etiqueta</div>
            </div>
            <label className="vlt-modal-x" htmlFor="consumos-modal" aria-label="Cerrar"><IconX size={18} /></label>
          </div>
          <div className="vlt-modal-body">
            <ConsumosExplorer key={`${d.from}-${d.to}`} rows={m.consumoRows} paymentTypes={m.explorerPaymentTypes} tags={m.explorerTags} defaultFrom={d.from} defaultTo={d.to} />
          </div>
        </div>
      </div>

      {/* modal: gasto por mes */}
      <input type="checkbox" id="month-modal" className="vlt-mtoggle" />
      <div className="vlt-modal vlt-month-modal" role="dialog" aria-modal="true" aria-label="Gasto por mes">
        <label className="vlt-modal-bg" htmlFor="month-modal" aria-label="Cerrar" />
        <div className="vlt-modal-card">
          <div className="vlt-modal-head">
            <div>
              <div className="vlt-modal-t">Gasto por mes</div>
              <div className="vlt-sub">Explora por fecha, tipo, medio o etiqueta</div>
            </div>
            <label className="vlt-modal-x" htmlFor="month-modal" aria-label="Cerrar"><IconX size={18} /></label>
          </div>
          <div className="vlt-modal-body">
            <MonthExplorer rows={m.explorerRows} paymentTypes={m.explorerPaymentTypes} tags={m.explorerTags} defaultFrom={`${d.year}-01-01`} defaultTo={d.today} />
          </div>
        </div>
      </div>

      {/* modal: cuentas por cobrar */}
      <input type="checkbox" id="accounts-modal" className="vlt-mtoggle" />
      <div className="vlt-modal vlt-accounts-modal" role="dialog" aria-modal="true" aria-label="Cuentas por cobrar">
        <label className="vlt-modal-bg" htmlFor="accounts-modal" aria-label="Cerrar" />
        <div className="vlt-modal-card">
          <div className="vlt-modal-head">
            <div>
              <div className="vlt-modal-t">Cuentas por cobrar</div>
              <div className="vlt-sub">Filtra por persona, estado y fecha</div>
            </div>
            <label className="vlt-modal-x" htmlFor="accounts-modal" aria-label="Cerrar"><IconX size={18} /></label>
          </div>
          <div className="vlt-modal-body">
            <AccountsExplorer rows={m.accountRows} persons={m.accountPersons} defaultFrom={m.accountsFrom} defaultTo={d.today} />
          </div>
        </div>
      </div>

      {/* modal: presupuesto completo */}
      <input type="checkbox" id="budget-modal" className="vlt-mtoggle" />
      <div className="vlt-modal vlt-budget-modal" role="dialog" aria-modal="true" aria-label="Presupuesto del mes">
        <label className="vlt-modal-bg" htmlFor="budget-modal" aria-label="Cerrar" />
        <div className="vlt-modal-card">
          <div className="vlt-modal-head">
            <div>
              <div className="vlt-modal-t">Presupuesto</div>
              <div className="vlt-sub">Explora el presupuesto de cada mes</div>
            </div>
            <label className="vlt-modal-x" htmlFor="budget-modal" aria-label="Cerrar"><IconX size={18} /></label>
          </div>
          <div className="vlt-modal-body">
            <BudgetExplorer
              initialMonth={d.budgetMonth}
              initialTotal={d.budgetTotal}
              initialSpent={d.monthPersonalSpend}
              initialPctUsed={d.pctUsed}
              initialRows={d.budgetRowsAll}
              maxMonth={d.budgetMonth}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
