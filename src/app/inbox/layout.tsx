import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Iv2Shell } from "@/components/shell";

export const metadata: Metadata = { title: "Por confirmar · Mi Bóveda" };

export default async function InboxLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const inicial = (user.email ?? "L").charAt(0).toUpperCase();
  return (
    <Iv2Shell initial={inicial} active="porconfirmar">
      {children}
    </Iv2Shell>
  );
}
