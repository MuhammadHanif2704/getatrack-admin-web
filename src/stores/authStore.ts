import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { AdminUser } from "@/types/auth";

const TOKEN_STORAGE_KEY = "getatrack_admin_token";
const USER_STORAGE_KEY = "getatrack_admin_user";

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(sessionStorage.getItem(TOKEN_STORAGE_KEY));
  const user = ref<AdminUser | null>(loadUser());

  const isAuthenticated = computed(() => !!token.value);
  const isAdmin = computed(() => user.value?.role === "admin");

  function loadUser(): AdminUser | null {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AdminUser;
    } catch {
      return null;
    }
  }

  function setSession(newToken: string, newUser: AdminUser) {
    token.value = newToken;
    user.value = newUser;
    sessionStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
  }

  function clearSession() {
    token.value = null;
    user.value = null;
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  }

  return {
    token,
    user,
    isAuthenticated,
    isAdmin,
    setSession,
    clearSession,
  };
});
