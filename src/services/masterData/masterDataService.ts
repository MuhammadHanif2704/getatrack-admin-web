import { apiClient } from "@/services/api/client";
import type { MasterResourceKey } from "@/types/masterData";
import type { PaginationMeta } from "@/types/operational";

export interface MasterDataListResponse<T> {
  status: string;
  data: T[];
  meta?: PaginationMeta;
}

export async function fetchMasterData<T>(
  resource: MasterResourceKey,
  params?: Record<string, string | number | boolean | undefined>,
): Promise<MasterDataListResponse<T>> {
  const { data } = await apiClient.get<MasterDataListResponse<T>>(
    `/admin/master-data/${resource}`,
    { params },
  );
  return data;
}

export async function fetchAllMasterData<T>(
  resource: MasterResourceKey,
): Promise<T[]> {
  const { data } = await apiClient.get<MasterDataListResponse<T>>(
    `/admin/master-data/${resource}`,
    { params: { all: true } },
  );
  return data.data;
}

export async function createMasterData<T>(
  resource: MasterResourceKey,
  payload: Record<string, unknown>,
): Promise<T> {
  const { data } = await apiClient.post<{ data: T }>(
    `/admin/master-data/${resource}`,
    payload,
  );
  return data.data;
}

export async function updateMasterData<T>(
  resource: MasterResourceKey,
  id: number,
  payload: Record<string, unknown>,
): Promise<T> {
  const { data } = await apiClient.put<{ data: T }>(
    `/admin/master-data/${resource}/${id}`,
    payload,
  );
  return data.data;
}

export async function deleteMasterData(
  resource: MasterResourceKey,
  id: number,
): Promise<void> {
  await apiClient.delete(`/admin/master-data/${resource}/${id}`);
}