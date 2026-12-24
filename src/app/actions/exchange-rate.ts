"use server";

import { createClient } from "@/lib/supabase/server";
import { fetchUsdRate } from "@/lib/exchange-rate";

export async function getUsdRate(date: string): Promise<number | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return fetchUsdRate(date);
}
