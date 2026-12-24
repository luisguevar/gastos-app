import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchUsdRate } from "@/lib/exchange-rate";
import { amountAppears, merchantKey, prepareEmailText } from "@/lib/ingest/email-text";
import { EXPENSE_KINDS, extractExpense, type PaymentMethod } from "@/lib/ingest/extract";

export type IncomingEmail = {
  messageId: string;
  sender: string;
  subject: string;
  receivedOn: string;
  html?: string;
  text?: string;
};

export type IngestResult = "pending" | "ignored" | "duplicate";

const METHOD_NAMES: Record<PaymentMethod, string> = {
  credit_card: "tarjeta credito",
  debit_card: "tarjeta debito",
  yape: "yape",
  plin: "plin",
  transfer: "transferencia",
  unknown: "",
};

function isRealDate(d: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
}

export async function processEmail(admin: SupabaseClient, userId: string, email: IncomingEmail): Promise<IngestResult> {
  const { data: seen, error: seenError } = await admin
    .from("email_imports").select("id").eq("user_id", userId).eq("message_id", email.messageId).maybeSingle();
  if (seenError) throw new Error(`email_imports: ${seenError.message}`);
  if (seen) return "duplicate";

  const [categoriesRes, typesRes, accountsRes, recurringRes] = await Promise.all([
    admin.from("categories").select("id,name").eq("user_id", userId).eq("activa", true),
    admin.from("payment_types").select("id,name").eq("user_id", userId).eq("activa", true),
    admin.from("payment_accounts").select("id,payment_type_id,last4").eq("user_id", userId).eq("activa", true),
    admin.from("recurring_payments").select("id,name").eq("user_id", userId).eq("active", true),
  ]);
  const failed = [categoriesRes, typesRes, accountsRes, recurringRes].find((r) => r.error);
  if (failed?.error) throw new Error(`catálogos: ${failed.error.message}`);

  type Named = { id: string; name: string };
  const categories = ((categoriesRes.data ?? []) as Named[]).map((c, i) => ({ ...c, key: `c${i + 1}` }));
  const recurring = ((recurringRes.data ?? []) as Named[]).map((r, i) => ({ ...r, key: `r${i + 1}` }));
  const types = (typesRes.data ?? []) as Named[];
  const accounts = (accountsRes.data ?? []) as { id: string; payment_type_id: string; last4: string | null }[];

  const text = prepareEmailText(email);
  const x = await extractExpense({
    subject: email.subject,
    receivedOn: email.receivedOn,
    text,
    categories: categories.map(({ key, name }) => ({ key, name })),
    recurring: recurring.map(({ key, name }) => ({ key, name })),
  });

  const base = { user_id: userId, message_id: email.messageId, sender: email.sender };
  let row: Record<string, unknown>;

  if (!x) {
    row = { ...base, status: "pending", title: email.subject.slice(0, 120), occurred_on: email.receivedOn, needs_review: true };
  } else {
    const isExpense = EXPENSE_KINDS.has(x.kind);
    const amount = Number.isFinite(x.amount) && x.amount > 0 && x.amount < 100_000_000 ? Math.round(x.amount * 100) / 100 : null;
    const dateOk = isRealDate(x.date) && x.date <= email.receivedOn;
    const occurredOn = dateOk ? x.date : email.receivedOn;
    const last4 = /^\d{4}$/.test(x.card_last4) ? x.card_last4 : null;
    const key = merchantKey(x.merchant_raw || x.title);

    const account = last4 ? accounts.find((a) => a.last4 === last4) : undefined;
    const methodName = METHOD_NAMES[x.payment_method];
    const typeId = account?.payment_type_id ?? types.find((t) => methodName !== "" && merchantKey(t.name) === methodName)?.id ?? null;

    let categoryId = categories.find((c) => c.key === x.category)?.id ?? null;
    if (isExpense && key) {
      const { data: previous } = await admin
        .from("email_imports").select("category_id")
        .eq("user_id", userId).eq("status", "saved").eq("merchant_key", key).not("category_id", "is", null)
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      const learned = (previous as { category_id: string } | null)?.category_id;
      if (learned && categories.some((c) => c.id === learned)) categoryId = learned;
    }

    row = {
      ...base,
      status: isExpense ? "pending" : "ignored",
      kind: x.kind,
      title: (x.title || x.merchant_raw || email.subject).slice(0, 120),
      merchant_key: key,
      currency: x.currency,
      amount,
      exchange_rate: isExpense && x.currency === "USD" ? await fetchUsdRate(occurredOn) : null,
      occurred_on: occurredOn,
      occurred_time: /^\d{2}:\d{2}$/.test(x.time) ? x.time : null,
      operation_number: x.operation_number.slice(0, 40) || null,
      card_last4: last4,
      category_id: categoryId,
      payment_type_id: typeId,
      payment_account_id: account?.id ?? null,
      recurring_payment_id: recurring.find((r) => r.key === x.recurring)?.id ?? null,
      needs_review: amount === null || !dateOk || !amountAppears(text, amount),
    };
  }

  const { error } = await admin.from("email_imports").insert(row);
  if (error?.code === "23505") return "duplicate";
  if (error) throw new Error(`email_imports: ${error.message}`);
  return row.status as IngestResult;
}
