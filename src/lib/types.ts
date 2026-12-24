import type { Currency } from "@/lib/money";

export type Catalog = {
  id: string;
  name: string;
  activa: boolean;
};

export type Category = Catalog & { icon: string | null };
export type Tag = Catalog;
export type PaymentType = Catalog;
export type Person = Catalog;
export type PaymentAccount = Catalog & { payment_type_id: string; last4: string | null };

export type ExpenseTag = {
  id: string;
  name: string;
};

export type ExpenseRow = {
  id: string;
  amount: number;
  currency: Currency;
  original_amount: number | null;
  exchange_rate: number | null;
  description: string | null;
  expense_date: string;
  category_id: string;
  category_name: string;
  category_icon: string | null;
  payment_type_id: string;
  payment_type_name: string;
  payment_account_id: string | null;
  payment_account_name: string | null;
  tags: ExpenseTag[];
  // Préstamos (is_loan = true). Para gastos normales: is_loan=false y el
  // resto en null/false.
  is_loan: boolean;
  loan_person_id: string | null;
  loan_person_name: string | null;
  loan_paid: boolean;
  loan_paid_date: string | null;
};

export type PendingImport = {
  id: string;
  kind: string;
  title: string;
  currency: Currency;
  amount: number | null;
  exchange_rate: number | null;
  occurred_on: string;
  occurred_time: string | null;
  card_last4: string | null;
  category_id: string | null;
  payment_type_id: string | null;
  payment_account_id: string | null;
  recurring_payment_id: string | null;
  recurring_name: string | null;
  recurring_paid: boolean;
  needs_review: boolean;
  duplicate_of: string | null;
};
