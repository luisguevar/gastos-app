"use client";

import { useState } from "react";
import { IconPlus, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Iv2Modal } from "@/components/modal";
import { RecurringForm, type RecurringDefaults } from "./recurring-form";
import { PayForm } from "./pay-form";
import { loadRecurringMonth, skipRecurring, unskipRecurring, undoRecurringPayment } from "@/app/actions/recurring";
import { iconByKey } from "@/lib/category-icons";
import { formatCurrency } from "@/lib/format";
import type { RecurringPayment } from "@/lib/queries";
import type { Category, PaymentType, PaymentAccount } from "@/lib/types";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function label(month: string): string {
  return `${MESES[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
}
function shiftMonth(month: string, delta: number): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)) - 1 + delta;
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
}
function monthEndOf(month: string): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month.slice(0, 7)}-${String(last).padStart(2, "0")}`;
}
function prettyDate(d: string): string {
  return `${Number(d.slice(8, 10))} ${MES_CORTO[Number(d.slice(5, 7)) - 1]}`;
}

export function RecurringClient({
  initialItems,
  initialMonth,
  categories,
  paymentTypes,
  paymentAccounts,
  today,
}: {
  initialItems: RecurringPayment[];
  initialMonth: string;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  today: string;
}) {
  const [month, setMonth] = useState(initialMonth);
  const [items, setItems] = useState<RecurringPayment[]>(initialItems);
  const [pending, setPending] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringPayment | null>(null);
  const [paying, setPaying] = useState<RecurringPayment | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  const maxMonth = initialMonth;
  const isCurrent = month === initialMonth;
  const todayDay = Number(today.slice(8, 10));

  async function reload(targetMonth = month) {
    setPending(true);
    try {
      setItems(await loadRecurringMonth(targetMonth));
    } finally {
      setPending(false);
    }
  }
  async function go(delta: number) {
    const nm = shiftMonth(month, delta);
    if (nm > maxMonth) return;
    setMonth(nm);
    await reload(nm);
  }
  function done() {
    setAddOpen(false);
    setEditing(null);
    setPaying(null);
    reload();
  }
  async function doSkip(id: string) { await skipRecurring(id, month); reload(); }
  async function doUnskip(id: string) { await unskipRecurring(id, month); reload(); }
  async function doUndo(expenseId: string) { await undoRecurringPayment(expenseId); reload(); }

  const pendientes = items.filter((i) => !i.paid && !i.skipped);
  const pagados = items.filter((i) => i.paid);
  const omitidos = items.filter((i) => i.skipped && !i.paid);
  const comprometido = items.reduce((s, i) => s + (i.paid ? i.paid.amount : i.skipped ? 0 : i.amount), 0);
  const pagadoTotal = pagados.reduce((s, i) => s + (i.paid?.amount ?? 0), 0);
  const pendienteTotal = pendientes.reduce((s, i) => s + i.amount, 0);

  const toDefaults = (r: RecurringPayment): RecurringDefaults => ({
    id: r.id, name: r.name, amount: r.amount, categoryId: r.categoryId,
    paymentTypeId: r.paymentTypeId, paymentAccountId: r.paymentAccountId, dueDay: r.dueDay, startMonth: r.startMonth,
  });

  function payDefaultDate(r: RecurringPayment): string {
    if (isCurrent) return today;
    const end = monthEndOf(month);
    if (r.dueDay != null) {
      const day = Math.min(r.dueDay, Number(end.slice(8, 10)));
      return `${month.slice(0, 7)}-${String(day).padStart(2, "0")}`;
    }
    return end;
  }

  function row(r: RecurringPayment) {
    const Icon = iconByKey(r.categoryIcon);
    const status: "paid" | "skip" | "pend" = r.paid ? "paid" : r.skipped ? "skip" : "pend";
    const over = status === "pend" && isCurrent && r.dueDay != null && r.dueDay < todayDay;
    return (
      <div className="vlt-xitem" key={r.id}>
        <button type="button" className="vlt-xmain" onClick={() => setEditing(r)}>
          <div className="vlt-xic"><Icon size={19} stroke={2} /></div>
          <div className="vlt-xbody">
            <div className="vlt-xtitle">{r.name}</div>
            <div className="vlt-xmeta">
              <span>
                {r.categoryName}
                {status === "paid" ? ` · pagado el ${prettyDate(r.paid!.date)}` : status === "skip" ? " · omitido este mes" : r.dueDay != null ? " · " : ""}
              </span>
              {status === "pend" && r.dueDay != null ? <span className={`vlt-rec-due${over ? " over" : ""}`}>{over ? `venció el ${r.dueDay}` : `vence el ${r.dueDay}`}</span> : null}
            </div>
          </div>
        </button>
        <div className="vlt-xright">
          {status === "paid" ? <span className="vlt-xpill paid">Pagado</span> : null}
          {status === "skip" ? <span className="vlt-xpill skip">Omitido</span> : null}
          <span className="vlt-xamt tnum">{formatCurrency(status === "paid" ? r.paid!.amount : r.amount)}</span>
          {status === "pend" ? <button type="button" className="vlt-rec-pay" onClick={() => setPaying(r)}>Pagar</button> : null}
        </div>
        <div className="vlt-xmenuwrap">
          <button type="button" className="vlt-xkebab" onClick={() => setMenuId(menuId === r.id ? null : r.id)} aria-label="Acciones">⋯</button>
          {menuId === r.id ? (
            <div className="vlt-xmenu">
              {status === "pend" ? <button type="button" onClick={() => { setMenuId(null); doSkip(r.id); }}>Omitir este mes</button> : null}
              {status === "skip" ? <button type="button" onClick={() => { setMenuId(null); doUnskip(r.id); }}>Reactivar</button> : null}
              {status === "paid" ? <button type="button" onClick={() => { setMenuId(null); doUndo(r.paid!.expenseId); }}>Deshacer pago</button> : null}
              <button type="button" onClick={() => { setMenuId(null); setEditing(r); }}>Editar</button>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", width: "100%" }}>
      {menuId ? <div className="vlt-xbackdrop" onClick={() => setMenuId(null)} /> : null}

      <div className="vlt-page-head">
        <div>
          <div className="vlt-page-t">Pagos fijos</div>
          <div className="vlt-page-sub">Tus pagos mensuales recurrentes</div>
        </div>
        <button type="button" className="vlt-rec-add" onClick={() => setAddOpen(true)}><IconPlus size={18} stroke={2} /> Nuevo fijo</button>
      </div>

      <div className="vlt-budnav" style={{ marginTop: 14 }}>
        <button type="button" onClick={() => go(-1)} disabled={pending} aria-label="Mes anterior"><IconChevronLeft size={16} /></button>
        <span>{label(month)}</span>
        <button type="button" onClick={() => go(1)} disabled={pending || month >= maxMonth} aria-label="Mes siguiente"><IconChevronRight size={16} /></button>
      </div>

      <div className="vlt-xsum" style={{ marginTop: 12, opacity: pending ? 0.5 : 1, transition: "opacity .15s" }}>
        <div className="vlt-xtile primary"><small>Comprometido</small><b className="tnum">{formatCurrency(comprometido)}</b></div>
        <div className="vlt-xtile good"><small>Pagado</small><b className="tnum">{formatCurrency(pagadoTotal)}</b></div>
        <div className="vlt-xtile"><small>Pendiente</small><b className="tnum">{formatCurrency(pendienteTotal)}</b></div>
      </div>

      {items.length === 0 ? (
        <div className="vlt-card" style={{ marginTop: 16, textAlign: "center", padding: "32px 16px" }}>
          <div className="vlt-empty">{isCurrent ? "Aún no tienes pagos fijos. Agrega uno (Claude, Spotify, internet…) con “Nuevo fijo”." : "No tenías pagos fijos en este mes."}</div>
        </div>
      ) : (
        <div className="vlt-card" style={{ marginTop: 16, padding: "6px 10px 10px", opacity: pending ? 0.5 : 1, transition: "opacity .15s", pointerEvents: pending ? "none" : "auto" }}>
          {pendientes.length > 0 ? (<><div className="vlt-rec-group">Pendientes <small>({pendientes.length})</small></div>{pendientes.map(row)}</>) : null}
          {pagados.length > 0 ? (<><div className="vlt-rec-group">Pagados <small>({pagados.length})</small></div>{pagados.map(row)}</>) : null}
          {omitidos.length > 0 ? (<><div className="vlt-rec-group">Omitidos <small>({omitidos.length})</small></div>{omitidos.map(row)}</>) : null}
        </div>
      )}

      <Iv2Modal open={addOpen} onClose={() => setAddOpen(false)} title="Nuevo pago fijo">
        <RecurringForm mode="create" categories={categories} paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} onSuccess={done} />
      </Iv2Modal>

      <Iv2Modal open={editing !== null} onClose={() => setEditing(null)} title="Editar pago fijo">
        {editing ? (
          <RecurringForm mode="edit" defaults={toDefaults(editing)} categories={categories} paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} onSuccess={done} />
        ) : null}
      </Iv2Modal>

      <Iv2Modal open={paying !== null} onClose={() => setPaying(null)} title={paying ? `Registrar pago · ${paying.name}` : "Registrar pago"}>
        {paying ? (
          <PayForm recurring={paying} paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} defaultDate={payDefaultDate(paying)} maxDate={today} onSuccess={done} />
        ) : null}
      </Iv2Modal>
    </div>
  );
}
