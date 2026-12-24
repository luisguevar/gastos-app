"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ConsumosFilterValues } from "@/lib/expense-filters";

type Ctx = {
  applyFilters: (patch: Partial<ConsumosFilterValues>) => void;
  goToPage: (p: number) => void;
  refetch: () => void;
  pending: boolean;
};

export const ConsumosCtx = createContext<Ctx>({ applyFilters() {}, goToPage() {}, refetch() {}, pending: false });

export function useConsumos() {
  return useContext(ConsumosCtx);
}

export function Overlay({ children }: { children: ReactNode }) {
  const { pending } = useConsumos();
  return (
    <div className={`vlt-overlay${pending ? " pending" : ""}`}>
      <div className="wrap">{children}</div>
      {pending ? (
        <div className="vlt-spin">
          <i />
        </div>
      ) : null}
    </div>
  );
}

export function Pager({ page, totalPages, total }: { page: number; totalPages: number; total: number }) {
  const { goToPage } = useConsumos();
  if (totalPages <= 1) return null;
  return (
    <div className="vlt-pager2">
      <span>
        Página {page} de {totalPages} · {total} registros
      </span>
      <div className="btns">
        <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
          ← Anterior
        </button>
        <button type="button" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
          Siguiente →
        </button>
      </div>
    </div>
  );
}
