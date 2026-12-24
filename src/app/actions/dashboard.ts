"use server";

import { computeDashboard } from "@/lib/dashboard";
import type { DashboardData, DashboardParams } from "@/lib/dashboard-types";

export async function loadDashboard(params: DashboardParams): Promise<DashboardData> {
  return computeDashboard(params);
}
