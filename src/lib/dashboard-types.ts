import type { ExpenseRow } from "@/lib/types";
import type { Currency } from "@/lib/money";

export const PAGE_SIZE = 6;
export const CUENTAS_PAGE = 4;

export type Tipo = "personal" | "cuentas";
export type Opt = { id: string; name: string };
export type DonaItem = { name: string; monto: number; color: string };
export type BudgetRow = { id: string; name: string; icon: string | null; spent: number; budget: number };
export type PayRow = { name: string; monto: number; accounts: { name: string; monto: number }[] };
export type Debtor = { id: string; name: string; total: number };

export type DashboardParams = { rango?: string; tipo?: string; desde?: string; hasta?: string };

export type DashboardData = {
  tipo: Tipo;
  rango: string;
  desde?: string;
  hasta?: string;
  today: string;
  chipLabel: string;
  conceptLabel: string;
  heroLabel: string;
  heroTotal: number;
  usd: { total: number; soles: number; count: number };
  deltaTotal: number | null;
  metaTotal: string;
  donaItems: DonaItem[];
  donaTotal: number;
  budgetTotal: number;
  monthPersonalSpend: number;
  pctUsed: number;
  budgetRowsAll: BudgetRow[];
  budgetMonth: string;
  recurring: {
    comprometido: number;
    pagadoTotal: number;
    count: number;
    paidCount: number;
    pendientes: { id: string; name: string; amount: number; dueDay: number | null; icon: string | null }[];
  };
  year: number;
  mesIdx: number;
  byMonth: number[];
  maxMonth: number;
  payTop: PayRow[];
  payTotal: number;
  payMax: number;
  estPend: number;
  estPaid: number;
  estTotal: number;
  estMax: number;
  porCobrar: number;
  personasCount: number;
  allDebtors: Debtor[];
  from: string;
  to: string;
  pendingImports: number;
  listed: { expenses: ExpenseRow[]; total: number };
};

export type ModalData = {
  explorerRows: { categoryId: string; categoryName: string; amount: number; isLoan: boolean; paymentTypeId: string | null; tagIds: string[]; date: string }[];
  consumoRows: { id: string; description: string; categoryName: string; categoryIcon: string | null; amount: number; currency: Currency; originalAmount: number | null; isLoan: boolean; personName: string | null; paymentTypeId: string | null; tagIds: string[]; date: string }[];
  accountRows: { personId: string; personName: string; amount: number; paid: boolean; date: string }[];
  accountPersons: Opt[];
  explorerPaymentTypes: Opt[];
  explorerTags: Opt[];
  accountsFrom: string;
};
