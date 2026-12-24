"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayInLima } from "@/lib/date";
import { moneyFromForm } from "@/lib/money";
import { claimImport, finishImport, releaseImport } from "@/lib/import-status";

export type ExpenseFormState = {
  error?: string;
};

function parseExpenseForm(formData: FormData) {
  const money = moneyFromForm(formData);
  const categoryId = String(formData.get("category_id") ?? "");
  const paymentTypeId = String(formData.get("payment_type_id") ?? "");
  const paymentAccountId = String(formData.get("payment_account_id") ?? "") || null;
  const description = String(formData.get("description") ?? "").trim();
  const expenseDate = String(formData.get("expense_date") ?? "");
  const tagIds = formData.getAll("tag_ids").map(String).filter(Boolean);

  if ("error" in money) return money;
  if (!categoryId) {
    return { error: "Selecciona una categoría." } as const;
  }
  if (!paymentTypeId) {
    return { error: "Selecciona un tipo de pago." } as const;
  }
  if (!expenseDate) {
    return { error: "Selecciona una fecha." } as const;
  }
  if (expenseDate > todayInLima()) {
    return { error: "La fecha no puede ser una fecha futura." } as const;
  }

  return {
    money,
    categoryId,
    paymentTypeId,
    paymentAccountId,
    description: description || null,
    expenseDate,
    tagIds,
  } as const;
}

export async function addExpense(
  _prevState: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const parsed = parseExpenseForm(formData);
  if ("error" in parsed) return parsed;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const importId = String(formData.get("import_id") ?? "");
  if (importId && !(await claimImport(supabase, importId))) {
    return { error: "Este gasto ya fue confirmado o descartado." };
  }

  const { data: expense, error } = await supabase
    .from("expenses")
    .insert({
      user_id: user.id,
      ...parsed.money,
      category_id: parsed.categoryId,
      payment_type_id: parsed.paymentTypeId,
      payment_account_id: parsed.paymentAccountId,
      description: parsed.description,
      expense_date: parsed.expenseDate,
      recurring_payment_id: String(formData.get("recurring_payment_id") ?? "") || null,
    })
    .select("id")
    .single();

  if (error || !expense) {
    if (importId) await releaseImport(supabase, importId);
    return { error: "No se pudo guardar el gasto. Intenta de nuevo." };
  }

  if (importId) {
    await finishImport(supabase, importId, expense.id, {
      categoryId: parsed.categoryId,
      paymentTypeId: parsed.paymentTypeId,
      paymentAccountId: parsed.paymentAccountId,
    });
    revalidatePath("/inbox");
  }

  if (parsed.tagIds.length > 0) {
    await supabase
      .from("expense_tags")
      .insert(parsed.tagIds.map((tagId) => ({ expense_id: expense.id, tag_id: tagId })));
  }

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  revalidatePath("/expenses");
  revalidatePath("/home");
  return {};
}

export async function updateExpense(
  id: string,
  _prevState: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const parsed = parseExpenseForm(formData);
  if ("error" in parsed) return parsed;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("expenses")
    .update({
      ...parsed.money,
      category_id: parsed.categoryId,
      payment_type_id: parsed.paymentTypeId,
      payment_account_id: parsed.paymentAccountId,
      description: parsed.description,
      expense_date: parsed.expenseDate,
    })
    .eq("id", id);

  if (error) {
    return { error: "No se pudo actualizar el gasto. Intenta de nuevo." };
  }

  await supabase.from("expense_tags").delete().eq("expense_id", id);
  if (parsed.tagIds.length > 0) {
    await supabase
      .from("expense_tags")
      .insert(parsed.tagIds.map((tagId) => ({ expense_id: id, tag_id: tagId })));
  }

  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  revalidatePath("/expenses");
  revalidatePath("/home");
  return {};
}

export async function deleteExpense(id: string) {
  const supabase = await createClient();
  await supabase.from("expenses").delete().eq("id", id);
  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  revalidatePath("/expenses");
  revalidatePath("/home");
}
