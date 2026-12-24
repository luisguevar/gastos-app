"use client";

import { useEffect, useRef, useState } from "react";
import { IconAlertTriangle, IconCalendarRepeat, IconChevronDown, IconMail, IconPencil } from "@tabler/icons-react";
import { CategoryChips } from "@/components/form-fields";
import { RateRow, useMoney } from "@/components/money-hero";
import { formatDate } from "@/lib/format";
import { parseDecimal, type Currency } from "@/lib/money";
import { paymentTypeRequiresAccount } from "@/lib/payment-icons";
import type { ConfirmValues } from "@/app/actions/inbox";
import type { Category, PaymentAccount, PaymentType, PendingImport } from "@/lib/types";

const SWIPE = 90;
const DRAG_START = 12;

export type CardDraft = {
  amount: number | null;
  currency: Currency;
  exchangeRate: number | null;
  categoryId: string;
  paymentTypeId: string;
  paymentAccountId: string | null;
  description: string;
  expenseDate: string;
  recurringPaymentId: string | null;
};

export function InboxCard({
  item,
  categories,
  paymentTypes,
  paymentAccounts,
  busy,
  paused,
  onSave,
  onDismiss,
  onEdit,
}: {
  item: PendingImport;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  busy: boolean;
  paused: boolean;
  onSave: (v: ConfirmValues) => void;
  onDismiss: () => void;
  onEdit: (draft: CardDraft) => void;
}) {
  const money = useMoney(
    { amount: item.amount, currency: item.currency, exchangeRate: item.exchange_rate },
    item.occurred_on
  );
  const [title, setTitle] = useState(item.title);
  const [categoryId, setCategoryId] = useState(item.category_id ?? "");
  const [method, setMethod] = useState(
    item.payment_type_id ? `${item.payment_type_id}|${item.payment_account_id ?? ""}` : ""
  );
  const [linkRecurring, setLinkRecurring] = useState(item.recurring_payment_id !== null && !item.recurring_paid);
  const [error, setError] = useState<string | null>(null);
  const [dx, setDx] = useState(0);
  const start = useRef<{ x: number; y: number; dragging: boolean } | null>(null);

  const [typeId = "", accountId = ""] = method.split("|");
  const typeName = paymentTypes.find((t) => t.id === typeId)?.name ?? "";
  const unknownCard =
    !!item.card_last4 && !accountId && (typeId === "" || (paymentTypeRequiresAccount(typeName) && paymentAccounts.some((a) => a.payment_type_id === typeId)));

  const warning =
    item.amount === null
      ? "No pude leer todo el correo. Completa los datos."
      : item.duplicate_of
        ? `Posible duplicado de: ${item.duplicate_of}.`
        : item.needs_review
          ? "Revisa el monto y la fecha con tu correo."
          : null;

  const draft = (): CardDraft => ({
    amount: money.amountInvalid ? null : parseDecimal(money.amount),
    currency: money.currency,
    exchangeRate: money.currency === "USD" && money.rate ? parseDecimal(money.rate) : null,
    categoryId,
    paymentTypeId: typeId,
    paymentAccountId: accountId || null,
    description: title,
    expenseDate: item.occurred_on,
    recurringPaymentId: linkRecurring ? item.recurring_payment_id : null,
  });

  function save() {
    if (busy) return;
    if (money.error) return setError(money.error);
    if (!categoryId) return setError("Elige una categoría.");
    if (!typeId) return setError("Elige el medio de pago.");
    setError(null);
    const d = draft();
    onSave({ ...d, amount: parseDecimal(money.amount) });
  }

  const keys = useRef({ save, onDismiss });
  keys.current = { save, onDismiss };
  useEffect(() => {
    if (paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input,select,textarea,button,summary,[role=dialog]")) return;
      if (document.querySelector(".vlt-modal[role=dialog]")) return;
      if (e.key === "ArrowRight") keys.current.save();
      else if (e.key === "ArrowLeft") keys.current.onDismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [paused]);

  function endSwipe(cancelled = false) {
    const dragged = start.current?.dragging ?? false;
    start.current = null;
    if (!dragged) return;
    const moved = dx;
    setDx(0);
    if (cancelled || busy) return;
    if (moved > SWIPE) save();
    else if (moved < -SWIPE) onDismiss();
  }

  return (
    <article
      className={`vlt-xcard${dx > SWIPE ? " ok" : dx < -SWIPE ? " no" : ""}${dx === 0 ? " rest" : ""}`}
      style={dx !== 0 ? { transform: `translateX(${dx}px) rotate(${dx / 40}deg)` } : undefined}
      onPointerDown={(e) => {
        if (busy || !e.isPrimary || e.button !== 0) return;
        const field = (e.target as HTMLElement).closest("input,select");
        if (field && (e.pointerType === "mouse" || field === document.activeElement)) return;
        start.current = { x: e.clientX, y: e.clientY, dragging: false };
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        const move = e.clientX - s.x;
        if (!s.dragging) {
          if (Math.abs(move) < DRAG_START || Math.abs(move) < Math.abs(e.clientY - s.y)) return;
          s.dragging = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        setDx(move);
      }}
      onPointerUp={() => endSwipe()}
      onPointerCancel={() => endSwipe(true)}
    >
      <div className="vlt-xcard-top">
        <span><IconMail size={15} stroke={2} /> {formatDate(item.occurred_on)}{item.occurred_time ? ` · ${item.occurred_time}` : ""}</span>
        <button type="button" onClick={() => onEdit(draft())} disabled={busy}><IconPencil size={14} stroke={2} /> Editar todo</button>
      </div>

      <input className="vlt-xcard-title" value={title} maxLength={140} onChange={(e) => setTitle(e.target.value)} aria-label="Descripción" placeholder="Descripción" />

      <div className="vlt-xf-amt vlt-xcard-amt">
        <span className="cur">{money.currency === "USD" ? "US$" : "S/"}</span>
        <input
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          value={money.amount}
          onChange={(e) => { money.setAmount(e.target.value); setError(null); }}
          placeholder="0.00"
          aria-label="Monto"
        />
      </div>
      <RateRow money={money} />

      {warning ? <p className="vlt-xwarn"><IconAlertTriangle size={16} stroke={2} /> {warning}</p> : null}

      <CategoryChips categories={categories} defaultId={categoryId} onChange={(id) => { setCategoryId(id); setError(null); }} />

      <div className="vlt-fld">
        <span className="vlt-flabel">Medio de pago{item.card_last4 ? ` · tarjeta terminada en ${item.card_last4}` : ""}</span>
        <div className="vlt-xf-select">
          <select value={method} onChange={(e) => { setMethod(e.target.value); setError(null); }} aria-label="Medio de pago">
            <option value="" disabled>Elige un medio</option>
            {paymentTypes.map((t) => {
              const own = paymentAccounts.filter((a) => a.payment_type_id === t.id);
              return [
                <option key={t.id} value={`${t.id}|`}>{t.name}</option>,
                ...own.map((a) => <option key={a.id} value={`${t.id}|${a.id}`}>{t.name} · {a.name}</option>),
              ];
            })}
          </select>
          <IconChevronDown className="chev" size={16} stroke={2} />
        </div>
        {unknownCard ? <span className="vlt-xhint">Elige qué tarjeta es y la recordaré para la próxima.</span> : null}
      </div>

      {item.recurring_payment_id && item.recurring_name ? (
        <button type="button" className={`vlt-chip vlt-xfixed${linkRecurring ? " on" : ""}`} aria-pressed={linkRecurring} onClick={() => setLinkRecurring((v) => !v)}>
          <span className="ic"><IconCalendarRepeat size={15} stroke={1.9} /></span>
          {item.recurring_paid ? `${item.recurring_name} ya figura pagado este mes` : `Marcar pagado el fijo: ${item.recurring_name}`}
        </button>
      ) : null}

      <p className="vlt-ferr vlt-xcard-err" aria-live="polite">{error}</p>

      <div className="vlt-xcard-actions">
        <button type="button" className="vlt-cancel" onClick={onDismiss} disabled={busy}>Descartar</button>
        <button type="button" className="vlt-submit" onClick={save} disabled={busy}>{busy ? "Guardando…" : "Guardar"}</button>
      </div>
    </article>
  );
}
