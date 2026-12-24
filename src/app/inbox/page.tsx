import { createClient } from "@/lib/supabase/server";
import { getCategories, getPaymentAccounts, getPaymentTypes, getPendingImports, getPeople, getTags } from "@/lib/queries";
import { InboxClient } from "@/components/inbox/inbox-client";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const supabase = await createClient();
  const [items, categories, paymentTypes, paymentAccounts, tags, people] = await Promise.all([
    getPendingImports(supabase),
    getCategories(supabase, { activeOnly: true }),
    getPaymentTypes(supabase, { activeOnly: true }),
    getPaymentAccounts(supabase, { activeOnly: true }),
    getTags(supabase, { activeOnly: true }),
    getPeople(supabase, { activeOnly: true }),
  ]);

  return (
    <InboxClient
      initialItems={items}
      categories={categories}
      paymentTypes={paymentTypes}
      paymentAccounts={paymentAccounts}
      tags={tags}
      people={people}
    />
  );
}
