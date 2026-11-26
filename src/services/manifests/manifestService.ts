import { apiClient } from "@/services/api/client";
import type {
  CreateManifestPayload,
  ManifestItem,
  PaginatedResponse,
  ShipmentItem,
} from "@/types/operational";

export interface ManifestListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  courier_id?: string | number;
  date_from?: string;
  date_to?: string;
}

export async function fetchManifests(
  params: ManifestListParams
): Promise<PaginatedResponse<ManifestItem>> {
  const response = await apiClient.get<PaginatedResponse<ManifestItem>>(
    "/admin/manifests",
    { params }
  );
  return response.data;
}

export async function fetchEligibleManifestShipments(
  courierId: number
): Promise<ShipmentItem[]> {
  const response = await apiClient.get<{
    success: boolean;
    data: ShipmentItem[];
  }>("/admin/manifests/eligible-shipments", {
    params: { courier_id: courierId },
  });
  return response.data.data;
}

export async function fetchManifestDetail(id: number): Promise<ManifestItem> {
  const response = await apiClient.get<{ success: boolean; data: ManifestItem }>(
    `/admin/manifests/${id}`
  );
  return response.data.data;
}

export async function createManifest(
  payload: CreateManifestPayload
): Promise<ManifestItem> {
  const response = await apiClient.post<{ success: boolean; data: ManifestItem }>(
    "/admin/manifests",
    payload
  );
  return response.data.data;
}

export async function addManifestShipments(
  manifestId: number,
  shipmentIds: number[]
): Promise<ManifestItem> {
  const response = await apiClient.post<{ success: boolean; data: ManifestItem }>(
    `/admin/manifests/${manifestId}/shipments`,
    { shipment_ids: shipmentIds }
  );
  return response.data.data;
}

export async function removeManifestShipment(
  manifestId: number,
  shipmentId: number
): Promise<ManifestItem> {
  const response = await apiClient.delete<{
    success: boolean;
    data: ManifestItem;
  }>(`/admin/manifests/${manifestId}/shipments/${shipmentId}`);
  return response.data.data;
}

export async function assignManifestCourier(
  manifestId: number,
  courierId: number
): Promise<ManifestItem> {
  const response = await apiClient.patch<{
    success: boolean;
    data: ManifestItem;
  }>(`/admin/manifests/${manifestId}/assign-courier`, { courier_id: courierId });
  return response.data.data;
}