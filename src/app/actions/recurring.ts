"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayInLima } from "@/lib/date";
import { toMoneyColumns, type Currency } from "@/lib/money";
import { getRecurringPayments, type RecurringPayment } from "@/lib/queries";

export type RecurringFormState = { error?: string };

function parse(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const amount = Number(String(formData.get("amount") ?? "").replace(",", "."));
  const categoryId = String(formData.get("category_id") ?? "");
  const paymentTypeId = String(formData.get("payment_type_id") ?? "") || null;
  const paymentAccountId = String(formData.get("payment_account_id") ?? "") || null;
  const dueDayRaw = String(formData.get("due_day") ?? "").trim();
  const dueDay = dueDayRaw ? Number(dueDayRaw) : null;
  const startMonthRaw = String(formData.get("start_month") ?? "").trim();
  const startMonth = /^\d{4}-\d{2}$/.test(startMonthRaw) ? `${startMonthRaw}-01` : `${todayInLima().slice(0, 7)}-01`;

  if (!name) return { error: "Ponle un nombre." } as const;
  if (!Number.isFinite(amount) || amount < 0) return { error: "Monto inválido." } as const;
  if (!categoryId) return { error: "Selecciona una categoría." } as const;
  if (dueDay !== null && (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31)) {
    return { error: "El día de pago debe ser entre 1 y 31." } as const;
  }
  return { name, amount, categoryId, paymentTypeId, paymentAccountId, dueDay, startMonth } as const;
}

export async function createRecurring(_prev: RecurringFormState, formData: FormData): Promise<RecurringFormState> {
  const p = parse(formData);
  if ("error" in p) return p;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("recurring_payments").insert({
    user_id: user.id,
    name: p.name,
    amount: p.amount,
    category_id: p.categoryId,
    payment_type_id: p.paymentTypeId,
    payment_account_id: p.paymentAccountId,
    due_day: p.dueDay,
    start_month: p.startMonth,
  });
  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  revalidatePath("/recurring");
  revalidatePath("/home");
  return {};
}

export async function updateRecurring(id: string, _prev: RecurringFormState, formData: FormData): Promise<RecurringFormState> {
  const p = parse(formData);
  if ("error" in p) return p;
  const supabase = await createClient();
  const { error } = await supabase.from("recurring_payments").update({
    name: p.name,
    amount: p.amount,
    category_id: p.categoryId,
    payment_type_id: p.paymentTypeId,
    payment_account_id: p.paymentAccountId,
    due_day: p.dueDay,
    start_month: p.startMonth,
  }).eq("id", id);
  if (error) return { error: "No se pudo actualizar." };
  revalidatePath("/recurring");
  revalidatePath("/home");
  return {};
}

export async function deleteRecurring(id: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from("recurring_payments").delete().eq("id", id);
  revalidatePath("/recurring");
  revalidatePath("/home");
}

export async function payRecurring(
  id: string,
  values: { amount: number; currency: Currency; exchangeRate: number | null; expenseDate: string; paymentTypeId: string; paymentAccountId: string | null; description: string | null }
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const money = toMoneyColumns(values.amount, values.currency, values.exchangeRate);
  if ("error" in money) return money;
  if (!values.paymentTypeId) return { error: "Selecciona un medio de pago." };
  if (!values.expenseDate || values.expenseDate > todayInLima()) return { error: "La fecha no puede ser futura." };

  const { data: rec } = await supabase.from("recurring_payments").select("category_id,name").eq("id", id).single();
  if (!rec) return { error: "No se encontró el pago recurrente." };

  const { error } = await supabase.from("expenses").insert({
    user_id: user.id,
    ...money,
    category_id: (rec as { category_id: string }).category_id,
    payment_type_id: values.paymentTypeId,
    payment_account_id: values.paymentAccountId,
    description: values.description ?? (rec as { name: string }).name,
    expense_date: values.expenseDate,
    recurring_payment_id: id,
  });
  if (error) return { error: "No se pudo registrar el pago." };
  revalidatePath("/recurring");
  revalidatePath("/home");
  revalidatePath("/expenses");
  return {};
}

export async function undoRecurringPayment(expenseId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from("expenses").delete().eq("id", expenseId);
  revalidatePath("/recurring");
  revalidatePath("/home");
  revalidatePath("/expenses");
}


function monthEndOf(month: string): string {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month.slice(0, 7)}-${String(last).padStart(2, "0")}`;
}

export async function loadRecurringMonth(month: string): Promise<RecurringPayment[]> {
  const supabase = await createClient();
  const from = `${month.slice(0, 7)}-01`;
  const to = monthEndOf(month);
  return getRecurringPayments(supabase, from, to);
}

export async function skipRecurring(id: string, month: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const from = `${month.slice(0, 7)}-01`;
  await supabase
    .from("recurring_skips")
    .upsert({ user_id: user.id, recurring_payment_id: id, month: from }, { onConflict: "user_id,recurring_payment_id,month" });
  revalidatePath("/recurring");
  revalidatePath("/home");
}

export async function unskipRecurring(id: string, month: string): Promise<void> {
  const supabase = await createClient();
  const from = `${month.slice(0, 7)}-01`;
  await supabase.from("recurring_skips").delete().eq("recurring_payment_id", id).eq("month", from);
  revalidatePath("/recurring");
  revalidatePath("/home");
}
