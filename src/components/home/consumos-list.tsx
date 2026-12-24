"use client";

import { useEffect, useRef, useState } from "react";
import { IconChevronLeft, IconChevronRight, IconSearch } from "@tabler/icons-react";
import { queryExpensesList } from "@/app/actions/expenses-query";
import { iconByKey } from "@/lib/category-icons";
import { formatDate } from "@/lib/format";
import { ExpenseAmount } from "@/components/expense-amount";
import type { ExpenseRow } from "@/lib/types";
import type { ExpenseFilters } from "@/lib/queries";

export function HomeConsumosList({
  filters,
  pageSize,
  initialRows,
  initialTotal,
}: {
  filters: ExpenseFilters;
  pageSize: number;
  initialRows: ExpenseRow[];
  initialTotal: number;
}) {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(initialRows);
  const [total, setTotal] = useState(initialTotal);
  const [pending, setPending] = useState(false);
  const [q, setQ] = useState("");
  const didMount = useRef(false);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);

  async function fetchPage(np: number, query: string) {
    setPending(true);
    try {
      const res = await queryExpensesList({ ...filters, search: query.trim() || undefined }, np, pageSize);
      setRows(res.rows);
      setTotal(res.total);
      setPage(np);
    } finally {
      setPending(false);
    }
  }

  function goTo(p: number) {
    const np = Math.min(Math.max(1, p), totalPages);
    if (np === page) return;
    fetchPage(np, q);
  }

  // Búsqueda reactiva con debounce (salta el primer render: initialRows ya es correcto).
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const t = setTimeout(() => fetchPage(1, q), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <>
      <div className="vlt-list-search">
        <div className="vlt-search-wrap">
          <IconSearch size={15} className="vlt-search-ic" stroke={2} />
          <input
            type="search"
            className="vlt-search-input vlt-search-pl"
            value={q}
            placeholder="Buscar en consumos…"
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div style={{ opacity: pending ? 0.5 : 1, transition: "opacity .15s", pointerEvents: pending ? "none" : "auto" }}>
        {rows.length === 0 && (
          <div className="vlt-empty" style={{ padding: "16px 0" }}>
            {q.trim() ? `Sin resultados para “${q.trim()}”` : "Sin consumos en este periodo"}
          </div>
        )}
        {rows.map((e) => {
          const Icon = iconByKey(e.category_icon);
          return (
            <div className="vlt-mv" key={e.id}>
              <div className="vlt-ci"><Icon size={19} stroke={2} /></div>
              <div className="vlt-t">
                <b>{e.description || e.category_name}</b>
                <small>
                  {e.category_name} · {formatDate(e.expense_date)}
                  {e.is_loan && e.loan_person_name ? ` · ${e.loan_person_name}` : ""}
                </small>
              </div>
              <div className="vlt-m tnum"><ExpenseAmount amount={e.amount} currency={e.currency} originalAmount={e.original_amount} /></div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="vlt-pager">
          <button type="button" className={`vlt-pg${page <= 1 ? " off" : ""}`} onClick={() => goTo(page - 1)} disabled={page <= 1}>
            <IconChevronLeft size={14} />
          </button>
          {pageNums.map((p, idx) => (
            <span key={p} style={{ display: "contents" }}>
              {idx > 0 && p - pageNums[idx - 1] > 1 && <span className="vlt-pg off">…</span>}
              <button type="button" className={`vlt-pg${p === page ? " on" : ""}`} onClick={() => goTo(p)}>
                {p}
              </button>
            </span>
          ))}
          <button type="button" className={`vlt-pg${page >= totalPages ? " off" : ""}`} onClick={() => goTo(page + 1)} disabled={page >= totalPages}>
            <IconChevronRight size={14} />
          </button>
        </div>
      )}
    </>
  );
}
