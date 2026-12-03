<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  BarChart3,
  Box,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Database,
  LayoutGrid,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Route as RouteIcon,
  Truck,
  User,
  X,
} from "lucide-vue-next";
import { useAuthStore } from "@/stores/authStore";

interface NavChildItem {
  label: string;
  to: string;
}

interface NavItem {
  label: string;
  to?: string;
  icon: unknown;
  matchPrefix?: string;
  children?: NavChildItem[];
}

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const isSidebarCollapsed = ref(false);
const isMobileMenuOpen = ref(false);
const isMasterDataOpen = ref(route.path.startsWith("/master-data"));
const isProfileMenuOpen = ref(false);
const profileDropdownRef = ref<HTMLElement | null>(null);

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    to: "/dashboard",
    icon: LayoutGrid,
    matchPrefix: "/dashboard",
  },
  {
    label: "Shipments",
    to: "/shipments",
    icon: Box,
    matchPrefix: "/shipments",
  },
  {
    label: "Manifests",
    to: "/manifests",
    icon: ClipboardList,
    matchPrefix: "/manifests",
  },
  {
    label: "Couriers",
    to: "/couriers",
    icon: Truck,
    matchPrefix: "/couriers",
  },
  {
    label: "Tracking",
    to: "/tracking",
    icon: RouteIcon,
    matchPrefix: "/tracking",
  },
  {
    label: "Master Data",
    icon: Database,
    matchPrefix: "/master-data",
    children: [
      { label: "Data Kontak", to: "/master-data/contacts" },
      { label: "Data Kota", to: "/master-data/cities" },
      { label: "Data Negara", to: "/master-data/countries" },
      { label: "Kategori Kontak", to: "/master-data/contact-categories" },
      { label: "Jenis Layanan", to: "/master-data/service-types" },
      { label: "Jenis Pengiriman", to: "/master-data/shipment-types" },
      { label: "Area Layanan", to: "/master-data/service-areas" },
    ],
  },
  {
    label: "Reports",
    to: "/reports",
    icon: BarChart3,
    matchPrefix: "/reports",
  },
];

const currentUser = computed(() => {
  const store = authStore as unknown as {
    user?: { name?: string; email?: string } | null;
  };
  return {
    name: store.user?.name || "Admin GeTaTrack",
    email: store.user?.email || "admin@getatrack.id",
  };
});

const userInitials = computed(() => {
  const parts = currentUser.value.name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
});

const breadcrumbSection = computed(() =>
  route.meta.section ? String(route.meta.section) : "",
);

const breadcrumbTitle = computed(() =>
  route.meta.title ? String(route.meta.title) : "Dashboard",
);

function isItemActive(item: NavItem): boolean {
  if (item.matchPrefix) {
    return route.path.startsWith(item.matchPrefix);
  }
  return item.to ? route.path === item.to : false;
}

function isChildActive(path: string): boolean {
  return route.path === path;
}

function handleNavClick(item: NavItem) {
  if (item.children) {
    if (isSidebarCollapsed.value) {
      isSidebarCollapsed.value = false;
      isMasterDataOpen.value = true;
    } else {
      isMasterDataOpen.value = !isMasterDataOpen.value;
    }
    return;
  }

  if (item.to) {
    router.push(item.to);
    isMobileMenuOpen.value = false;
  }
}

function goToProfile() {
  isProfileMenuOpen.value = false;
  isMobileMenuOpen.value = false;
  router.push("/profile");
}

async function handleLogout() {
  isProfileMenuOpen.value = false;

  const store = authStore as unknown as Record<string, unknown>;

  try {
    if (typeof store.logout === "function") {
      await (store.logout as () => Promise<void> | void)();
    } else if (typeof store.logoutAdmin === "function") {
      await (store.logoutAdmin as () => Promise<void> | void)();
    } else if (typeof store.clearAuth === "function") {
      (store.clearAuth as () => void)();
    }
  } catch {
    // Tetap lanjut hapus sesi lokal meskipun request API logout gagal
  }

  localStorage.clear();
  sessionStorage.clear();
  window.location.replace("/login");
}

function handleClickOutside(event: MouseEvent) {
  if (
    profileDropdownRef.value &&
    !profileDropdownRef.value.contains(event.target as Node)
  ) {
    isProfileMenuOpen.value = false;
  }
}

watch(
  () => route.path,
  (newPath) => {
    if (newPath.startsWith("/master-data")) {
      isMasterDataOpen.value = true;
    }
    isMobileMenuOpen.value = false;
    isProfileMenuOpen.value = false;
  },
);

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<template>
  <div class="flex min-h-screen bg-[#F4F5F8] text-[#0F172A]">
    <!-- Backdrop Mobile -->
    <div
      v-if="isMobileMenuOpen"
      class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
      @click="isMobileMenuOpen = false"
    />

    <!-- Sidebar -->
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
        isSidebarCollapsed ? 'w-[76px]' : 'w-64',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <!-- Brand Header -->
      <div
        class="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-4"
      >
        <button
          type="button"
          class="flex items-center gap-3 overflow-hidden text-left"
          @click="router.push('/dashboard')"
        >
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1644E8] text-white shadow-sm shadow-blue-600/25"
          >
            <Box class="h-5 w-5" />
          </div>
          <div v-if="!isSidebarCollapsed" class="truncate">
            <p class="text-sm font-bold leading-tight text-[#0F172A]">
              GeTaTrack
            </p>
            <p class="text-[11px] font-medium text-[#64748B]">
              Logistics Control
            </p>
          </div>
        </button>

        <button
          type="button"
          class="hidden rounded-lg p-1.5 text-[#64748B] hover:bg-blue-50/70 hover:text-[#1644E8] lg:inline-flex"
          :title="isSidebarCollapsed ? 'Perluas Sidebar' : 'Kecilkan Sidebar'"
          @click="isSidebarCollapsed = !isSidebarCollapsed"
        >
          <PanelLeftOpen v-if="isSidebarCollapsed" class="h-4 w-4" />
          <PanelLeftClose v-else class="h-4 w-4" />
        </button>

        <button
          type="button"
          class="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 lg:hidden"
          @click="isMobileMenuOpen = false"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <!-- Navigation List -->
      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div v-for="item in navItems" :key="item.label">
          <button
            type="button"
            :class="[
              'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all',
              !item.children && isItemActive(item)
                ? 'bg-[#1644E8] text-white shadow-[0_6px_16px_-4px_rgba(22,68,232,0.4)]'
                : item.children && isItemActive(item)
                  ? 'bg-blue-50/80 text-[#1644E8]'
                  : 'text-[#475569] hover:bg-blue-50/60 hover:text-[#1644E8]',
              isSidebarCollapsed ? 'justify-center px-2' : '',
            ]"
            :title="isSidebarCollapsed ? item.label : undefined"
            @click="handleNavClick(item)"
          >
            <span class="flex items-center gap-3 truncate">
              <component :is="item.icon" class="h-4 w-4 shrink-0" />
              <span v-if="!isSidebarCollapsed" class="truncate">
                {{ item.label }}
              </span>
            </span>

            <ChevronDown
              v-if="item.children && !isSidebarCollapsed"
              :class="[
                'h-3.5 w-3.5 shrink-0 transition-transform duration-150',
                isMasterDataOpen ? 'rotate-180' : '',
              ]"
            />
          </button>

          <!-- Submenu Master Data -->
          <div
            v-if="item.children && isMasterDataOpen && !isSidebarCollapsed"
            class="ml-4 mt-1 space-y-0.5 border-l border-[#E2E8F0] pl-3"
          >
            <router-link
              v-for="child in item.children"
              :key="child.to"
              :to="child.to"
              :class="[
                'block rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                isChildActive(child.to)
                  ? 'bg-[#1644E8] font-semibold text-white shadow-xs'
                  : 'text-[#64748B] hover:bg-blue-50/60 hover:text-[#1644E8]',
              ]"
            >
              {{ child.label }}
            </router-link>
          </div>
        </div>
      </nav>

      <!-- Profil Admin & Logout di Pojok Kiri Bawah -->
      <div
        ref="profileDropdownRef"
        class="relative shrink-0 border-t border-[#E2E8F0] p-3"
      >
        <!-- Popover Menu (Muncul ke Atas) -->
        <div
          v-if="isProfileMenuOpen"
          class="absolute bottom-full left-3 z-50 mb-2 w-56 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-lg"
        >
          <div class="border-b border-slate-100 px-3.5 py-2.5">
            <p class="truncate text-xs font-bold text-[#0F172A]">
              {{ currentUser.name }}
            </p>
            <p class="truncate text-[11px] text-[#64748B]">
              {{ currentUser.email }}
            </p>
          </div>

          <div class="py-1">
            <button
              type="button"
              class="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-blue-50/60 hover:text-[#1644E8]"
              @click="goToProfile"
            >
              <User class="h-3.5 w-3.5 text-[#64748B]" />
              Profil Admin
            </button>
          </div>

          <div class="border-t border-slate-100 pt-1">
            <button
              type="button"
              class="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              @click="handleLogout"
            >
              <LogOut class="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>

        <!-- Tombol Trigger Profil -->
        <button
          type="button"
          :title="isSidebarCollapsed ? currentUser.name : undefined"
          :class="[
            'flex w-full items-center rounded-xl border border-transparent p-2 text-left transition-colors hover:border-[#E2E8F0] hover:bg-[#F4F5F8]',
            isProfileMenuOpen ? 'border-[#E2E8F0] bg-[#F4F5F8]' : '',
            isSidebarCollapsed ? 'justify-center' : 'justify-between gap-2.5',
          ]"
          @click="isProfileMenuOpen = !isProfileMenuOpen"
        >
          <div class="flex min-w-0 items-center gap-2.5">
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1644E8] text-xs font-bold text-white shadow-xs shadow-blue-600/25"
            >
              {{ userInitials }}
            </div>
            <div v-if="!isSidebarCollapsed" class="min-w-0">
              <p class="truncate text-xs font-bold leading-tight text-[#0F172A]">
                {{ currentUser.name }}
              </p>
              <p class="truncate text-[11px] text-[#64748B]">Administrator</p>
            </div>
          </div>

          <ChevronUp
            v-if="!isSidebarCollapsed"
            :class="[
              'h-3.5 w-3.5 shrink-0 text-[#64748B] transition-transform duration-150',
              isProfileMenuOpen ? 'rotate-180' : '',
            ]"
          />
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- Top Header -->
      <header
        class="sticky top-0 z-30 flex h-16 items-center border-b border-[#E2E8F0] bg-white px-4 sm:px-6"
      >
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-blue-50/60 hover:text-[#1644E8] lg:hidden"
            @click="isMobileMenuOpen = true"
          >
            <Menu class="h-4 w-4" />
          </button>

          <!-- Breadcrumb -->
          <nav class="flex items-center gap-1.5 text-xs">
            <span class="font-medium text-[#64748B]">GeTaTrack</span>
            <template v-if="breadcrumbSection">
              <ChevronRight class="h-3.5 w-3.5 text-[#94A3B8]" />
              <span class="font-medium text-[#64748B]">
                {{ breadcrumbSection }}
              </span>
            </template>
            <ChevronRight class="h-3.5 w-3.5 text-[#94A3B8]" />
            <span class="font-bold text-[#0F172A]">
              {{ breadcrumbTitle }}
            </span>
          </nav>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 p-4 sm:p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>