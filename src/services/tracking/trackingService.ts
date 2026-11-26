import { apiClient } from "@/services/api/client";
import type { PaginatedResponse, TrackingLogItem } from "@/types/operational";

export interface TrackingListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  courier_id?: string | number;
  date_from?: string;
  date_to?: string;
}

export async function fetchTrackingLogs(
  params: TrackingListParams
): Promise<PaginatedResponse<TrackingLogItem>> {
  const response = await apiClient.get<PaginatedResponse<TrackingLogItem>>(
    "/admin/tracking",
    { params }
  );
  return response.data;
}