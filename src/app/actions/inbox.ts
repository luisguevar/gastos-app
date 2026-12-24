"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayInLima } from "@/lib/date";
import { claimImport, finishImport, releaseImport } from "@/lib/import-status";
import { toMoneyColumns, type Currency } from "@/lib/money";

function revalidateAll() {
  for (const path of ["/inbox", "/home", "/expenses", "/recurring", "/accounts"]) revalidatePath(path);
}

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export type ConfirmValues = {
  description: string;
  amount: number;
  currency: Currency;
  exchangeRate: number | null;
  expenseDate: string;
  categoryId: string;
  paymentTypeId: string;
  paymentAccountId: string | null;
  recurringPaymentId: string | null;
};

export async function confirmImport(id: string, v: ConfirmValues): Promise<{ error?: string }> {
  const { supabase, user } = await requireUser();
  const money = toMoneyColumns(v.amount, v.currency, v.exchangeRate);
  if ("error" in money) return money;
  if (!v.categoryId) return { error: "Elige una categoría." };
  if (!v.paymentTypeId) return { error: "Elige el medio de pago." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.expenseDate) || v.expenseDate > todayInLima()) return { error: "La fecha no puede ser futura." };

  if (!(await claimImport(supabase, id))) return { error: "Este gasto ya fue confirmado o descartado." };

  const { data: expense, error } = await supabase
    .from("expenses")
    .insert({
      user_id: user.id,
      ...money,
      category_id: v.categoryId,
      payment_type_id: v.paymentTypeId,
      payment_account_id: v.paymentAccountId,
      description: v.description.trim().slice(0, 140) || null,
      expense_date: v.expenseDate,
      recurring_payment_id: v.recurringPaymentId,
    })
    .select("id")
    .single();
  if (error || !expense) {
    await releaseImport(supabase, id);
    return { error: "No se pudo guardar el gasto. Intenta de nuevo." };
  }

  await finishImport(supabase, id, expense.id, {
    categoryId: v.categoryId,
    paymentTypeId: v.paymentTypeId,
    paymentAccountId: v.paymentAccountId,
  });

  const { data: personal } = await supabase.from("tags").select("id").eq("name", "Personal").eq("activa", true).limit(1);
  if (personal?.[0]) await supabase.from("expense_tags").insert({ expense_id: expense.id, tag_id: personal[0].id });

  revalidateAll();
  return {};
}

export async function dismissImport(id: string): Promise<{ error?: string }> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("email_imports").update({ status: "dismissed" }).eq("id", id).eq("status", "pending");
  if (error) return { error: "No se pudo descartar. Intenta de nuevo." };
  revalidateAll();
  return {};
}

export async function undoImport(id: string): Promise<{ error?: string }> {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("email_imports").select("expense_id").eq("id", id).maybeSingle();
  if (!data) return { error: "No se encontró el gasto." };
  const expenseId = (data as { expense_id: string | null }).expense_id;
  if (expenseId) {
    const { error } = await supabase.from("expenses").delete().eq("id", expenseId);
    if (error) return { error: "No se pudo deshacer. Intenta de nuevo." };
  }
  await releaseImport(supabase, id);
  revalidateAll();
  return {};
}
