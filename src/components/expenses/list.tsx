"use client";

import { useState, useTransition } from "react";
import { IconCheck, IconRotateClockwise } from "@tabler/icons-react";
import { Iv2Modal } from "@/components/modal";
import { ExpenseForm } from "@/components/expense-form";
import { LoanForm } from "@/components/loan-form";
import { ExpenseAmount } from "@/components/expense-amount";
import { useConsumos } from "@/components/expenses/view";
import { deleteExpense } from "@/app/actions/expenses";
import { deleteLoan, setLoanPaid } from "@/app/actions/loans";
import { iconByKey } from "@/lib/category-icons";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Category, ExpenseRow, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

export function ConsumosList({
  rows,
  categories,
  paymentTypes,
  paymentAccounts,
  tags,
  people,
  emptyLabel = "No hay consumos con este filtro.",
}: {
  rows: ExpenseRow[];
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  people: Person[];
  emptyLabel?: string;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { refetch } = useConsumos();

  const editing = rows.find((r) => r.id === editingId) ?? null;
  const deleting = rows.find((r) => r.id === deletingId) ?? null;

  if (rows.length === 0) {
    return <p className="vlt-empty" style={{ padding: "28px 0", textAlign: "center" }}>{emptyLabel}</p>;
  }

  function togglePaid(row: ExpenseRow) {
    setPendingId(row.id);
    startTransition(async () => {
      await setLoanPaid(row.id, !row.loan_paid);
      setPendingId(null);
      refetch();
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const { id, is_loan } = deleting;
    startTransition(async () => {
      if (is_loan) await deleteLoan(id);
      else await deleteExpense(id);
      setDeletingId(null);
      refetch();
    });
  }

  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });
  const yesterdayStr = (() => {
    const d = new Date(`${todayStr}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  })();
  const dayHeader = (ymd: string) => {
    if (ymd === todayStr) return `Hoy · ${formatDate(ymd)}`;
    if (ymd === yesterdayStr) return `Ayer · ${formatDate(ymd)}`;
    return formatDate(ymd);
  };
  const groups: { key: string; rows: ExpenseRow[]; subtotal: number }[] = [];
  for (const row of rows) {
    let g = groups[groups.length - 1];
    if (!g || g.key !== row.expense_date) {
      g = { key: row.expense_date, rows: [], subtotal: 0 };
      groups.push(g);
    }
    g.rows.push(row);
    g.subtotal += row.amount;
  }

  return (
    <>
      {menuId ? <div className="vlt-xbackdrop" onClick={() => setMenuId(null)} /> : null}
      <div className="vlt-xlist">
        {groups.map((g) => (
          <div key={g.key}>
            <div className="vlt-xday">
              <span className="d">{dayHeader(g.key)}</span>
              <span className="sub">{formatCurrency(g.subtotal)}</span>
            </div>
            {g.rows.map((row) => {
              const Icon = iconByKey(row.category_icon);
              return (
                <div className={`vlt-xitem${row.is_loan ? " loan" : ""}`} key={row.id}>
                  <button type="button" className="vlt-xmain" onClick={() => setEditingId(row.id)}>
                    <div className="vlt-xic"><Icon size={19} stroke={2} /></div>
                    <div className="vlt-xbody">
                      <div className="vlt-xtitle">{row.description || row.category_name}</div>
                      <div className="vlt-xmeta">
                        <span>
                          {row.category_name}
                          {row.is_loan && row.loan_person_name ? ` · ${row.loan_person_name}` : ""}
                          {row.payment_type_name ? ` · ${row.payment_type_name}` : ""}
                        </span>
                        {row.tags.map((t) => (
                          <span className="vlt-xtag" key={t.id}>{t.name}</span>
                        ))}
                      </div>
                    </div>
                  </button>

                  <div className="vlt-xright">
                  {row.is_loan ? (
                    <button
                      type="button"
                      className={`vlt-xpill ${row.loan_paid ? "paid" : "pend"}`}
                      onClick={() => togglePaid(row)}
                      disabled={isPending && pendingId === row.id}
                      title={row.loan_paid ? "Marcar pendiente" : "Marcar pagado"}
                    >
                      {row.loan_paid ? <IconRotateClockwise size={11} /> : <IconCheck size={11} />}
                      {row.loan_paid ? "Pagado" : "Pendiente"}
                    </button>
                  ) : null}

                  <span className="vlt-xamt tnum"><ExpenseAmount amount={row.amount} currency={row.currency} originalAmount={row.original_amount} /></span>
                  </div>

                  <div className="vlt-xmenuwrap">
                    <button type="button" className="vlt-xkebab" onClick={() => setMenuId(menuId === row.id ? null : row.id)} aria-label="Acciones">⋯</button>
                    {menuId === row.id ? (
                      <div className="vlt-xmenu">
                        <button type="button" onClick={() => { setMenuId(null); setEditingId(row.id); }}>Editar</button>
                        <button type="button" className="del" onClick={() => { setMenuId(null); setDeletingId(row.id); }}>Eliminar</button>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <Iv2Modal
        open={editing !== null}
        onClose={() => setEditingId(null)}
        title={editing?.is_loan ? "Editar cuenta" : "Editar gasto"}
      >
        {editing && editing.is_loan ? (
          <LoanForm
            mode="edit"
            loanId={editing.id}
            categories={categories}
            paymentTypes={paymentTypes}
            paymentAccounts={paymentAccounts}
            tags={tags}
            people={people}
            defaults={{
              amount: editing.original_amount ?? editing.amount,
              currency: editing.currency,
              exchangeRate: editing.exchange_rate,
              categoryId: editing.category_id,
              paymentTypeId: editing.payment_type_id,
              paymentAccountId: editing.payment_account_id,
              description: editing.description ?? "",
              expenseDate: editing.expense_date,
              tagIds: editing.tags.map((t) => t.id),
              personId: editing.loan_person_id,
              paid: editing.loan_paid,
            }}
            onSuccess={() => { setEditingId(null); refetch(); }}
          />
        ) : editing ? (
          <ExpenseForm
            mode="edit"
            expenseId={editing.id}
            categories={categories}
            paymentTypes={paymentTypes}
            paymentAccounts={paymentAccounts}
            tags={tags}
            defaults={{
              amount: editing.original_amount ?? editing.amount,
              currency: editing.currency,
              exchangeRate: editing.exchange_rate,
              categoryId: editing.category_id,
              paymentTypeId: editing.payment_type_id,
              paymentAccountId: editing.payment_account_id,
              description: editing.description ?? "",
              expenseDate: editing.expense_date,
              tagIds: editing.tags.map((t) => t.id),
            }}
            onSuccess={() => { setEditingId(null); refetch(); }}
          />
        ) : null}
      </Iv2Modal>

      <Iv2Modal
        open={deleting !== null}
        onClose={() => setDeletingId(null)}
        title={`Eliminar ${deleting?.is_loan ? "cuenta" : "gasto"}`}
        subtitle="Esta acción no se puede deshacer."
      >
        {deleting ? (
          <>
            <div className="vlt-preview">
              <div className="pv-top">
                <b>{deleting.description || deleting.category_name}</b>
                <b className="tnum"><ExpenseAmount amount={deleting.amount} currency={deleting.currency} originalAmount={deleting.original_amount} /></b>
              </div>
              <small>
                {deleting.category_name} · {formatDate(deleting.expense_date)}
              </small>
            </div>
            <div className="vlt-confirm-actions">
              <button type="button" className="vlt-cancel" onClick={() => setDeletingId(null)} disabled={isPending}>
                Cancelar
              </button>
              <button type="button" className="vlt-danger" onClick={confirmDelete} disabled={isPending}>
                {isPending ? "Eliminando…" : "Eliminar"}
              </button>
            </div>
          </>
        ) : null}
      </Iv2Modal>
    </>
  );
}
