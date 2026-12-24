import type { SupabaseClient } from "@supabase/supabase-js";

export async function claimImport(supabase: SupabaseClient, id: string): Promise<boolean> {
  const { data } = await supabase
    .from("email_imports")
    .update({ status: "saved" })
    .eq("id", id)
    .eq("status", "pending")
    .select("id");
  return (data ?? []).length === 1;
}

export async function releaseImport(supabase: SupabaseClient, id: string): Promise<void> {
  await supabase.from("email_imports").update({ status: "pending", expense_id: null }).eq("id", id);
}

export async function finishImport(
  supabase: SupabaseClient,
  id: string,
  expenseId: string,
  chosen: { categoryId: string; paymentTypeId: string; paymentAccountId: string | null }
): Promise<void> {
  const { data } = await supabase
    .from("email_imports")
    .update({
      expense_id: expenseId,
      category_id: chosen.categoryId,
      payment_type_id: chosen.paymentTypeId,
      payment_account_id: chosen.paymentAccountId,
    })
    .eq("id", id)
    .select("card_last4")
    .maybeSingle();

  const last4 = (data as { card_last4: string | null } | null)?.card_last4;
  if (!last4 || !chosen.paymentAccountId) return;

  const { data: known } = await supabase.from("payment_accounts").select("id").eq("last4", last4).limit(1);
  if ((known ?? []).length > 0) return;
  const { data: learned } = await supabase
    .from("payment_accounts")
    .update({ last4 })
    .eq("id", chosen.paymentAccountId)
    .is("last4", null)
    .select("id");
  if ((learned ?? []).length === 0) return;
  await supabase
    .from("email_imports")
    .update({ payment_type_id: chosen.paymentTypeId, payment_account_id: chosen.paymentAccountId })
    .eq("status", "pending")
    .eq("card_last4", last4)
    .is("payment_account_id", null);
}
