import { formatCurrency, formatUsd } from "@/lib/format";
import type { Currency } from "@/lib/money";

export function ExpenseAmount({ amount, currency, originalAmount }: { amount: number; currency: Currency; originalAmount: number | null }) {
  if (currency !== "USD" || originalAmount === null) return <>{formatCurrency(amount)}</>;
  return (
    <span className="vlt-xusd">
      {formatUsd(originalAmount)}
      <small>{formatCurrency(amount)}</small>
    </span>
  );
}
