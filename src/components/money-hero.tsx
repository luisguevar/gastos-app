"use client";

import { useEffect, useState } from "react";
import { getUsdRate } from "@/app/actions/exchange-rate";
import { DateField } from "@/components/ui/date-field";
import { todayInLima } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import { isAmountInvalid, parseDecimal, toMoneyColumns, type Currency } from "@/lib/money";

export type MoneyDefaults = {
  amount?: number | null;
  currency?: Currency;
  exchangeRate?: number | null;
};

export function useMoney(defaults: MoneyDefaults | undefined, initialDate: string) {
  const [amount, setAmount] = useState(defaults?.amount ? defaults.amount.toFixed(2) : "");
  const [currency, setCurrency] = useState<Currency>(defaults?.currency ?? "PEN");
  const [rate, setRateState] = useState(defaults?.exchangeRate ? String(defaults.exchangeRate) : "");
  const [rateFixed, setRateFixed] = useState(!!defaults?.exchangeRate);
  const [rateLoading, setRateLoading] = useState(false);
  const [date, setDate] = useState(initialDate);

  useEffect(() => {
    if (currency !== "USD" || rateFixed) return;
    let cancelled = false;
    setRateLoading(true);
    getUsdRate(date)
      .then((r) => {
        if (!cancelled && r !== null) setRateState(String(r));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setRateLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currency, date, rateFixed]);

  const setRate = (v: string) => {
    setRateFixed(true);
    setRateLoading(false);
    setRateState(v);
  };

  const result = toMoneyColumns(parseDecimal(amount), currency, currency === "USD" ? parseDecimal(rate) : null);
  const error = "error" in result ? result.error : null;

  return {
    amount, setAmount,
    currency, setCurrency,
    rate, setRate, rateLoading,
    date, setDate,
    amountInvalid: isAmountInvalid(amount),
    error,
    solesAmount: "error" in result ? null : result.amount,
    reset: () => setAmount(""),
  };
}

export type MoneyState = ReturnType<typeof useMoney>;

export function CurrencyToggle({ money }: { money: MoneyState }) {
  return (
    <div className="vlt-seg vlt-xcur" role="group" aria-label="Moneda">
      <button type="button" className={money.currency === "PEN" ? "on" : undefined} aria-pressed={money.currency === "PEN"} onClick={() => money.setCurrency("PEN")}>S/ Soles</button>
      <button type="button" className={money.currency === "USD" ? "on" : undefined} aria-pressed={money.currency === "USD"} onClick={() => money.setCurrency("USD")}>US$ Dólares</button>
    </div>
  );
}

export function RateRow({ money }: { money: MoneyState }) {
  if (money.currency !== "USD") return null;
  return (
    <div className="vlt-xrate">
      <label>
        T.C.
        <input
          name="exchange_rate"
          type="number"
          inputMode="decimal"
          step="0.0001"
          min="1"
          max="20"
          required
          value={money.rate}
          onChange={(e) => money.setRate(e.target.value)}
          placeholder={money.rateLoading ? "…" : "0.000"}
          aria-label="Tipo de cambio"
        />
      </label>
      <span className="tnum">{money.solesAmount !== null ? `= ${formatCurrency(money.solesAmount)}` : "Ingresa el tipo de cambio"}</span>
    </div>
  );
}

export function MoneyHero({ money, maxDate }: { money: MoneyState; maxDate?: string }) {
  const [touched, setTouched] = useState(false);
  return (
    <div className="vlt-xf-hero">
      <CurrencyToggle money={money} />
      <input type="hidden" name="currency" value={money.currency} />
      <div className="vlt-xf-amt">
        <span className="cur">{money.currency === "USD" ? "US$" : "S/"}</span>
        <input
          name="amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          required
          value={money.amount}
          onChange={(e) => money.setAmount(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="0.00"
          aria-label="Monto"
        />
      </div>
      <RateRow money={money} />
      <DateField name="expense_date" defaultValue={money.date} max={maxDate ?? todayInLima()} onChange={money.setDate} />
      {touched && money.amountInvalid ? (
        <span className="vlt-ferr" style={{ display: "block", marginTop: 8 }}>El monto debe ser mayor a cero.</span>
      ) : null}
    </div>
  );
}
