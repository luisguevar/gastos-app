"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCheck } from "@tabler/icons-react";
import { Iv2Modal } from "@/components/modal";
import { ExpenseForm } from "@/components/expense-form";
import { LoanForm } from "@/components/loan-form";
import { InboxCard, type CardDraft } from "@/components/inbox/inbox-card";
import { confirmImport, dismissImport, undoImport, type ConfirmValues } from "@/app/actions/inbox";
import type { Category, PaymentAccount, PaymentType, PendingImport, Person, Tag } from "@/lib/types";

type Done = { item: PendingImport; saved: boolean };

export function InboxClient({
  initialItems,
  categories,
  paymentTypes,
  paymentAccounts,
  tags,
  people,
}: {
  initialItems: PendingImport[];
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  people: Person[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [history, setHistory] = useState<Done[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<CardDraft | null>(null);
  const [tab, setTab] = useState<"gasto" | "cuenta">("gasto");

  const current = items[0];
  const last = history[history.length - 1];

  function advance(item: PendingImport, saved: boolean, v?: ConfirmValues) {
    const kept: PendingImport = v
      ? {
          ...item,
          title: v.description || item.title,
          amount: v.amount,
          exchange_rate: v.exchangeRate,
          category_id: v.categoryId,
          payment_type_id: v.paymentTypeId,
          payment_account_id: v.paymentAccountId,
        }
      : item;
    setHistory((h) => [...h, { item: kept, saved }]);
    setItems((list) =>
      list
        .filter((i) => i.id !== item.id)
        .map((i) =>
          v?.paymentAccountId && item.card_last4 && i.card_last4 === item.card_last4 && !i.payment_account_id
            ? { ...i, payment_type_id: v.paymentTypeId, payment_account_id: v.paymentAccountId }
            : i
        )
    );
    router.refresh();
  }

  async function run(action: () => Promise<{ error?: string }>, onOk: () => void) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await action();
      if (res.error) setError(res.error);
      else onOk();
    } catch {
      setError("No hay conexión. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  const save = (item: PendingImport, v: ConfirmValues) =>
    run(() => confirmImport(item.id, v), () => advance(item, true, v));
  const dismiss = (item: PendingImport) => run(() => dismissImport(item.id), () => advance(item, false));
  const undo = () => {
    if (!last) return;
    run(() => undoImport(last.item.id), () => {
      setHistory((h) => h.slice(0, -1));
      setItems((list) => [last.item, ...list]);
      router.refresh();
    });
  };

  const closeEditing = useCallback(() => setEditing(null), []);
  const formDone = () => {
    if (!current) return;
    setEditing(null);
    setError(null);
    advance(current, true);
  };

  const formDefaults = editing && {
    amount: editing.amount,
    currency: editing.currency,
    exchangeRate: editing.exchangeRate,
    categoryId: editing.categoryId,
    paymentTypeId: editing.paymentTypeId,
    paymentAccountId: editing.paymentAccountId,
    description: editing.description,
    expenseDate: editing.expenseDate,
  };
  const savedCount = history.filter((h) => h.saved).length;

  return (
    <div className="vlt-xinbox">
      <div className="vlt-page-head">
        <div>
          <div className="vlt-page-t">Por confirmar</div>
          <div className="vlt-page-sub">
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "gasto detectado" : "gastos detectados"} en tu correo`
              : "Gastos detectados en tu correo"}
          </div>
        </div>
      </div>

      {error || last || items.length > 1 ? <div className="vlt-xundo">
        <span aria-live="polite" className={error ? "vlt-ferr" : undefined}>
          {error ?? (last ? `${last.item.title}: ${last.saved ? "guardado" : "descartado"}` : "")}
        </span>
        <div>
          {items.length > 1 ? (
            <button type="button" className="later" onClick={() => { setError(null); setItems(([first, ...rest]) => [...rest, first]); }} disabled={busy}>Más tarde</button>
          ) : null}
          {last ? <button type="button" onClick={undo} disabled={busy}>Deshacer</button> : null}
        </div>
      </div> : null}

      {current ? (
        <div className="vlt-xdeck">
          <InboxCard
            key={current.id}
            item={current}
            categories={categories}
            paymentTypes={paymentTypes}
            paymentAccounts={paymentAccounts}
            busy={busy}
            paused={editing !== null}
            onSave={(v) => save(current, v)}
            onDismiss={() => dismiss(current)}
            onEdit={(draft) => { setTab("gasto"); setEditing(draft); }}
          />
          {items.length > 1 ? <div className="vlt-xdeck-1" aria-hidden="true" /> : null}
          {items.length > 2 ? <div className="vlt-xdeck-2" aria-hidden="true" /> : null}
        </div>
      ) : (
        <div className="vlt-card vlt-xinbox-empty">
          <span className="ic"><IconCheck size={26} stroke={2.2} /></span>
          <b>Estás al día</b>
          <p>
            {savedCount > 0
              ? `Guardaste ${savedCount} ${savedCount === 1 ? "gasto" : "gastos"}.`
              : "Cuando llegue un correo de consumo aparecerá aquí."}
          </p>
          <a className="vlt-btn vlt-btn-ghost" href="/expenses">Ver consumos</a>
        </div>
      )}

      <Iv2Modal open={editing !== null} onClose={closeEditing} title="Completar gasto" subtitle={current?.title}>
        {editing && current && formDefaults ? (
          <>
            <div className="vlt-seg" style={{ marginBottom: 16, width: "fit-content" }}>
              <button type="button" className={tab === "gasto" ? "on" : undefined} onClick={() => setTab("gasto")}>Gasto</button>
              <button type="button" className={tab === "cuenta" ? "on" : undefined} onClick={() => setTab("cuenta")}>Cuenta</button>
            </div>
            {tab === "gasto" ? (
              <ExpenseForm
                mode="create"
                importId={current.id}
                recurringPaymentId={editing.recurringPaymentId}
                categories={categories}
                paymentTypes={paymentTypes}
                paymentAccounts={paymentAccounts}
                tags={tags}
                defaults={{ ...formDefaults, tagIds: tags.filter((t) => t.name === "Personal").map((t) => t.id) }}
                onSuccess={formDone}
              />
            ) : (
              <LoanForm
                mode="create"
                importId={current.id}
                categories={categories}
                paymentTypes={paymentTypes}
                paymentAccounts={paymentAccounts}
                tags={tags}
                people={people}
                defaults={{ ...formDefaults, tagIds: [], personId: null, paid: false }}
                onSuccess={formDone}
              />
            )}
          </>
        ) : null}
      </Iv2Modal>
    </div>
  );
}
