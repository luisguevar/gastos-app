import { createClient } from "@/lib/supabase/server";
import { getCategories, getPaymentAccounts, getPaymentTypes, getRecurringPayments } from "@/lib/queries";
import { monthStart, monthEnd, todayInLima } from "@/lib/date";
import { RecurringClient } from "@/components/recurring/recurring-client";

export const dynamic = "force-dynamic";

export default async function RecurringPage() {
  const supabase = await createClient();
  const monthFrom = monthStart(0);
  const monthTo = monthEnd(0);
  const today = todayInLima();

  const [items, categories, paymentTypes, paymentAccounts] = await Promise.all([
    getRecurringPayments(supabase, monthFrom, monthTo),
    getCategories(supabase, { activeOnly: true }),
    getPaymentTypes(supabase, { activeOnly: true }),
    getPaymentAccounts(supabase, { activeOnly: true }),
  ]);

  return (
    <RecurringClient
      initialItems={items}
      initialMonth={monthFrom}
      categories={categories}
      paymentTypes={paymentTypes}
      paymentAccounts={paymentAccounts}
      today={today}
    />
  );
}
