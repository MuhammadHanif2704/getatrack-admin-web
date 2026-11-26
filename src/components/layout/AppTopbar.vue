<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ChevronRight, LogOut, Settings, User } from "lucide-vue-next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { logoutAdmin } from "@/services/auth/authService";
import { useAuthStore } from "@/stores/authStore";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const sectionTitle = computed(() => (route.meta.section as string) || "Admin");
const currentTitle = computed(() => (route.meta.title as string) || "Dashboard");

const adminName = computed(() => authStore.user?.name || "Administrator");
const adminEmail = computed(() => authStore.user?.email || "admin@getatrack.id");
const adminInitials = computed(() =>
  adminName.value
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
);

async function handleLogout() {
  try {
    await logoutAdmin();
  } catch {
    // Tetap bersihkan sesi lokal meskipun token sudah kedaluwarsa di server
  } finally {
    authStore.clearSession();
    await router.push("/login");
  }
}
</script>

<template>
  <header
    class="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-6"
  >
    <!-- Breadcrumb -->
    <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-sm">
      <span class="font-medium text-[#64748B]">GeTaTrack</span>
      <ChevronRight class="h-4 w-4 text-[#94A3B8]" />
      <span class="font-medium text-[#64748B]">{{ sectionTitle }}</span>
      <ChevronRight class="h-4 w-4 text-[#94A3B8]" />
      <span class="font-semibold text-[#0F172A]">{{ currentTitle }}</span>
    </nav>

    <!-- Admin Profile Dropdown -->
    <div class="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <button
            type="button"
            class="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-slate-50"
          >
            <Avatar class="h-7 w-7">
              <AvatarFallback class="bg-[#173B63] text-xs font-semibold text-white">
                {{ adminInitials }}
              </AvatarFallback>
            </Avatar>
            <div class="hidden sm:block">
              <p class="text-xs font-semibold leading-none text-[#0F172A]">
                {{ adminName }}
              </p>
              <p class="mt-1 text-[11px] leading-none text-[#64748B]">
                Administrator
              </p>
            </div>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" class="w-56">
          <DropdownMenuLabel>
            <div class="flex flex-col space-y-1">
              <p class="text-sm font-medium leading-none">{{ adminName }}</p>
              <p class="text-xs leading-none text-[#64748B]">{{ adminEmail }}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem class="cursor-pointer" @click="router.push('/settings')">
            <User class="mr-2 h-4 w-4" />
            <span>Profil Admin</span>
          </DropdownMenuItem>
          <DropdownMenuItem class="cursor-pointer" @click="router.push('/settings')">
            <Settings class="mr-2 h-4 w-4" />
            <span>Pengaturan Akun</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            class="cursor-pointer text-red-600 focus:text-red-600"
            @click="handleLogout"
          >
            <LogOut class="mr-2 h-4 w-4" />
            <span>Keluar</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </header>
</template>