import { apiClient } from "@/services/api/client";
import type { AdminUser, LoginPayload, LoginResponse } from "@/types/auth";

export async function loginAdmin(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>("/admin/login", payload);
  return response.data;
}

export async function fetchCurrentUser(): Promise<AdminUser> {
  const response = await apiClient.get<{ success?: boolean; data?: AdminUser } & AdminUser>(
    "/user"
  );
  if (response.data && "data" in response.data && response.data.data) {
    return response.data.data;
  }
  return response.data as AdminUser;
}

export async function logoutAdmin(): Promise<void> {
  await apiClient.post("/logout");
}