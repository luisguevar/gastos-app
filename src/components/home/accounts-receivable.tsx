"use client";

import { useState } from "react";
import { IconChevronLeft, IconChevronRight, IconUser } from "@tabler/icons-react";
import { formatCurrency } from "@/lib/format";

export function AccountsReceivable({
  debtors,
  pageSize = 4,
}: {
  debtors: { id: string; name: string; total: number }[];
  pageSize?: number;
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(debtors.length / pageSize));
  const p = Math.min(page, totalPages);
  const slice = debtors.slice((p - 1) * pageSize, p * pageSize);
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - p) <= 1);

  return (
    <div style={{ marginTop: "8px" }}>
      {slice.length === 0 && <div className="vlt-empty" style={{ padding: "18px 0", textAlign: "center" }}>Todo al día — nadie te debe en este periodo.</div>}
      {slice.map((d) => (
        <div className="vlt-mv" key={d.id}>
          <div className="vlt-ci"><IconUser size={18} stroke={1.75} /></div>
          <div className="vlt-t"><b>{d.name}</b></div>
          <div className="vlt-m tnum">{formatCurrency(d.total)}</div>
        </div>
      ))}
      {totalPages > 1 && (
        <div className="vlt-pager">
          <button type="button" className={`vlt-pg${p <= 1 ? " off" : ""}`} onClick={() => setPage(p - 1)} disabled={p <= 1}><IconChevronLeft size={14} /></button>
          {pageNums.map((n, idx) => (
            <span key={n} style={{ display: "contents" }}>
              {idx > 0 && n - pageNums[idx - 1] > 1 && <span className="vlt-pg off">…</span>}
              <button type="button" className={`vlt-pg${n === p ? " on" : ""}`} onClick={() => setPage(n)}>{n}</button>
            </span>
          ))}
          <button type="button" className={`vlt-pg${p >= totalPages ? " off" : ""}`} onClick={() => setPage(p + 1)} disabled={p >= totalPages}><IconChevronRight size={14} /></button>
        </div>
      )}
    </div>
  );
}
