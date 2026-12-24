import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Las rutas de este grupo (dashboard, gastos, prestamos) solo redirigen al
// diseño nuevo. El shell viejo (Sidebar/MobileNav/theme-toggle) ya no se usa.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <>{children}</>;
}
