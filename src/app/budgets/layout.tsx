import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Iv2Shell } from "@/components/shell";

export const metadata: Metadata = { title: "Presupuestos · Mi Bóveda" };

export default async function PresupuestosLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const inicial = (user.email ?? "L").charAt(0).toUpperCase();
  return (
    <Iv2Shell initial={inicial} active="presupuestos">
      {children}
    </Iv2Shell>
  );
}
