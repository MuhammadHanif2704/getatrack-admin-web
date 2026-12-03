<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, RouterLink } from "vue-router";
import { ChevronDown, PanelLeftClose, PanelLeftOpen, PackageCheck } from "lucide-vue-next";
import { ADMIN_NAVIGATION, type NavItem } from "@/constants/navigation";

const props = defineProps<{
  collapsed: boolean;
}>();

const emit = defineEmits<{
  (e: "toggle-collapse"): void;
}>();

const route = useRoute();
const openGroups = ref<Record<string, boolean>>({
  "Master Data": route.path.startsWith("/master-data"),
});

watch(
  () => route.path,
  (newPath) => {
    if (newPath.startsWith("/master-data")) {
      openGroups.value["Master Data"] = true;
    }
  }
);

function isItemActive(item: NavItem): boolean {
  if (item.to) {
    return route.path === item.to || route.path.startsWith(`${item.to}/`);
  }
  if (item.children) {
    return item.children.some((child) => route.path === child.to);
  }
  return false;
}

function toggleGroup(title: string) {
  if (props.collapsed) {
    emit("toggle-collapse");
    openGroups.value[title] = true;
    return;
  }
  openGroups.value[title] = !openGroups.value[title];
}

const sidebarWidthClass = computed(() =>
  props.collapsed ? "w-[72px]" : "w-64"
);
</script>

<template>
  <aside
    :class="[
      'flex h-screen shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200',
      sidebarWidthClass,
    ]"
  >
    <!-- Brand Header -->
    <div
      class="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4"
    >
      <RouterLink to="/dashboard" class="flex items-center gap-3 overflow-hidden">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1644E8] text-white shadow-sm shadow-blue-600/25"
        >
          <PackageCheck class="h-5 w-5" />
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <p class="truncate text-sm font-bold tracking-tight text-[#0F172A]">
            GeTaTrack
          </p>
          <p class="truncate text-[11px] font-medium text-[#64748B]">
            Logistics Control
          </p>
        </div>
      </RouterLink>

      <button
        v-if="!collapsed"
        type="button"
        title="Ciutkan Sidebar"
        class="rounded-lg p-1.5 text-[#64748B] hover:bg-blue-50/70 hover:text-[#1644E8]"
        @click="emit('toggle-collapse')"
      >
        <PanelLeftClose class="h-4 w-4" />
      </button>
    </div>

    <!-- Expand button when collapsed -->
    <div v-if="collapsed" class="flex justify-center border-b border-[#E2E8F0] py-2">
      <button
        type="button"
        title="Perluas Sidebar"
        class="rounded-lg p-1.5 text-[#64748B] hover:bg-blue-50/70 hover:text-[#1644E8]"
        @click="emit('toggle-collapse')"
      >
        <PanelLeftOpen class="h-4 w-4" />
      </button>
    </div>

    <!-- Navigation List -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <template v-for="item in ADMIN_NAVIGATION" :key="item.title">
        <!-- Menu Tanpa Submenu -->
        <RouterLink
          v-if="item.to"
          :to="item.to"
          :title="collapsed ? item.title : undefined"
          :class="[
            'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
            isItemActive(item)
              ? 'bg-[#1644E8] text-white shadow-[0_6px_16px_-4px_rgba(22,68,232,0.4)]'
              : 'text-[#64748B] hover:bg-blue-50/60 hover:text-[#1644E8]',
            collapsed ? 'justify-center px-2' : '',
          ]"
        >
          <component
            :is="item.icon"
            :class="[
              'h-4 w-4 shrink-0',
              isItemActive(item)
                ? 'text-white'
                : 'text-[#64748B] group-hover:text-[#1644E8]',
            ]"
          />
          <span v-if="!collapsed" class="truncate">{{ item.title }}</span>
        </RouterLink>

        <!-- Menu Dengan Submenu (Master Data) -->
        <div v-else class="space-y-1">
          <button
            type="button"
            :title="collapsed ? item.title : undefined"
            :class="[
              'group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              isItemActive(item)
                ? 'bg-blue-50/80 text-[#1644E8]'
                : 'text-[#64748B] hover:bg-blue-50/60 hover:text-[#1644E8]',
              collapsed ? 'justify-center px-2' : '',
            ]"
            @click="toggleGroup(item.title)"
          >
            <div class="flex items-center gap-3 overflow-hidden">
              <component
                :is="item.icon"
                :class="[
                  'h-4 w-4 shrink-0',
                  isItemActive(item)
                    ? 'text-[#1644E8]'
                    : 'text-[#64748B] group-hover:text-[#1644E8]',
                ]"
              />
              <span v-if="!collapsed" class="truncate">{{ item.title }}</span>
            </div>
            <ChevronDown
              v-if="!collapsed"
              :class="[
                'h-4 w-4 shrink-0 transition-transform duration-200',
                openGroups[item.title] ? 'rotate-180' : '',
              ]"
            />
          </button>

          <div
            v-if="!collapsed && openGroups[item.title]"
            class="ml-4 space-y-0.5 border-l border-[#E2E8F0] pl-3"
          >
            <RouterLink
              v-for="sub in item.children"
              :key="sub.to"
              :to="sub.to"
              :class="[
                'block rounded-lg px-2.5 py-2 text-xs font-medium transition-colors',
                route.path === sub.to
                  ? 'bg-[#1644E8] text-white'
                  : 'text-[#64748B] hover:bg-blue-50/60 hover:text-[#1644E8]',
              ]"
            >
              {{ sub.title }}
            </RouterLink>
          </div>
        </div>
      </template>
    </nav>

    <!-- Footer Version -->
    <div class="border-t border-[#E2E8F0] p-3">
      <div
        v-if="!collapsed"
        class="rounded-xl bg-[#F4F5F8] px-3 py-2 text-[11px] text-[#64748B]"
      >
        <p class="font-semibold text-[#0F172A]">Admin Portal v1.0</p>
        <p class="mt-0.5">Terhubung ke GeTaTrack API</p>
      </div>
    </div>
  </aside>
</template>