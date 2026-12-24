export type Currency = "PEN" | "USD";

export type MoneyColumns = {
  amount: number;
  currency: Currency;
  original_amount: number | null;
  exchange_rate: number | null;
};

const MAX_AMOUNT = 99_999_999;

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function parseDecimal(value: string): number {
  const clean = value.trim().replace(",", ".");
  return clean === "" ? NaN : Number(clean);
}

export function isAmountInvalid(value: string): boolean {
  const n = parseDecimal(value);
  return !Number.isFinite(n) || n <= 0;
}

export function toMoneyColumns(
  value: number,
  currency: Currency,
  rate: number | null
): MoneyColumns | { error: string } {
  if (!Number.isFinite(value) || round2(value) <= 0) return { error: "El monto debe ser mayor a cero." };
  if (currency === "PEN") {
    if (value > MAX_AMOUNT) return { error: "El monto es demasiado grande." };
    return { amount: round2(value), currency, original_amount: null, exchange_rate: null };
  }
  if (rate === null || !Number.isFinite(rate) || rate < 1 || rate > 20) {
    return { error: "Revisa el tipo de cambio." };
  }
  const exchangeRate = Math.round(rate * 10_000) / 10_000;
  const original = round2(value);
  const amount = round2(original * exchangeRate);
  if (amount > MAX_AMOUNT) return { error: "El monto es demasiado grande." };
  return { amount, currency, original_amount: original, exchange_rate: exchangeRate };
}

export function moneyFromForm(formData: FormData): MoneyColumns | { error: string } {
  const currency: Currency = formData.get("currency") === "USD" ? "USD" : "PEN";
  return toMoneyColumns(
    parseDecimal(String(formData.get("amount") ?? "")),
    currency,
    currency === "USD" ? parseDecimal(String(formData.get("exchange_rate") ?? "")) : null
  );
}
