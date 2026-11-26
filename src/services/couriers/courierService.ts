import { apiClient } from "@/services/api/client";
import type {
  CourierDetailData,
  CourierFormPayload,
  CourierItem,
  PaginatedResponse,
} from "@/types/operational";

export interface CourierListParams {
  page?: number;
  per_page?: number;
  search?: string;
  is_active?: string;
}

export async function fetchCouriers(
  params: CourierListParams
): Promise<PaginatedResponse<CourierItem>> {
  const response = await apiClient.get<PaginatedResponse<CourierItem>>(
    "/admin/couriers",
    { params }
  );
  return response.data;
}

export async function fetchCourierDetail(
  id: number
): Promise<CourierDetailData> {
  const response = await apiClient.get<{
    success: boolean;
    data: CourierDetailData;
  }>(`/admin/couriers/${id}`);
  return response.data.data;
}

export async function createCourier(
  payload: CourierFormPayload
): Promise<CourierItem> {
  const response = await apiClient.post<{ success: boolean; data: CourierItem }>(
    "/admin/couriers",
    payload
  );
  return response.data.data;
}

export async function updateCourier(
  id: number,
  payload: CourierFormPayload
): Promise<CourierItem> {
  const response = await apiClient.put<{ success: boolean; data: CourierItem }>(
    `/admin/couriers/${id}`,
    payload
  );
  return response.data.data;
}

export async function toggleCourierActive(id: number): Promise<CourierItem> {
  const response = await apiClient.patch<{
    success: boolean;
    data: CourierItem;
  }>(`/admin/couriers/${id}/toggle-active`);
  return response.data.data;
}