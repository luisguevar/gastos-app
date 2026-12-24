import { computeDashboard, computeModalData } from "@/lib/dashboard";
import { DashboardBody } from "@/components/home/dashboard-body";

export const dynamic = "force-dynamic";

export default async function InicioPage({
  searchParams,
}: {
  searchParams: { rango?: string; tipo?: string; desde?: string; hasta?: string };
}) {
  const [data, modal] = await Promise.all([
    computeDashboard({
      rango: searchParams?.rango,
      tipo: searchParams?.tipo,
      desde: searchParams?.desde,
      hasta: searchParams?.hasta,
    }),
    computeModalData(),
  ]);

  return <DashboardBody initial={data} modal={modal} />;
}
