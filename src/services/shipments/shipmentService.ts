import { apiClient } from "@/services/api/client";
import type {
  PaginatedResponse,
  ShipmentFormOptions,
  ShipmentFormPayload,
  ShipmentItem,
} from "@/types/operational";

export interface ShipmentListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  courier_id?: string | number;
  date_from?: string;
  date_to?: string;
}

export async function fetchShipments(
  params: ShipmentListParams,
): Promise<PaginatedResponse<ShipmentItem>> {
  const response = await apiClient.get<PaginatedResponse<ShipmentItem>>(
    "/admin/shipments",
    { params },
  );
  return response.data;
}

export async function fetchShipmentFormOptions(): Promise<ShipmentFormOptions> {
  const response = await apiClient.get<{ data: ShipmentFormOptions }>(
    "/admin/shipments/form-options",
  );
  return response.data.data;
}

export async function fetchShipmentDetail(id: number): Promise<ShipmentItem> {
  const response = await apiClient.get<{ data: ShipmentItem }>(
    `/admin/shipments/${id}`,
  );
  return response.data.data;
}

export async function createShipment(
  payload: ShipmentFormPayload,
): Promise<ShipmentItem> {
  const response = await apiClient.post<{ data: ShipmentItem }>(
    "/admin/shipments",
    payload,
  );
  return response.data.data;
}

export async function updateShipment(
  id: number,
  payload: ShipmentFormPayload,
): Promise<ShipmentItem> {
  const response = await apiClient.put<{ data: ShipmentItem }>(
    `/admin/shipments/${id}`,
    payload,
  );
  return response.data.data;
}

export async function assignShipmentCourier(
  id: number,
  courierId: number,
): Promise<ShipmentItem> {
  const response = await apiClient.put<{ data: ShipmentItem }>(
    `/admin/shipments/${id}/assign-courier`,
    { courier_id: courierId },
  );
  return response.data.data;
}

export async function deleteShipment(id: number): Promise<void> {
  await apiClient.delete(`/admin/shipments/${id}`);
}