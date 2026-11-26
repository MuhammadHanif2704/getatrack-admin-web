import { apiClient } from "@/services/api/client";

export interface AdminProfile {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role?: string;
  created_at?: string;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone?: string | null;
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export async function fetchAdminProfile(): Promise<AdminProfile> {
  const response = await apiClient.get<{ data: AdminProfile }>("/admin/profile");
  return response.data.data;
}

export async function updateAdminProfile(
  payload: UpdateProfilePayload,
): Promise<AdminProfile> {
  const response = await apiClient.put<{ data: AdminProfile }>(
    "/admin/profile",
    payload,
  );
  return response.data.data;
}

export async function updateAdminPassword(
  payload: UpdatePasswordPayload,
): Promise<void> {
  await apiClient.put("/admin/profile/password", payload);
}