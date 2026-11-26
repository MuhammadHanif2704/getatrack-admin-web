import { apiClient } from "@/services/api/client";
import type {
  DashboardOverviewData,
  DashboardOverviewResponse,
} from "@/types/dashboard";

export async function fetchDashboardOverview(): Promise<DashboardOverviewData> {
  const response = await apiClient.get<DashboardOverviewResponse>(
    "/admin/dashboard/overview"
  );
  return response.data.data;
}