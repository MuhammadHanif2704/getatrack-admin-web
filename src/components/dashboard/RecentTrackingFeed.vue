<script setup lang="ts">
import { RouterLink } from "vue-router";
import { ArrowRight, Clock, History } from "lucide-vue-next";
import StatusBadge from "@/components/common/StatusBadge.vue";
import { Skeleton } from "@/components/ui/skeleton";
import type { RecentTrackingActivityItem } from "@/types/dashboard";
import { formatDateTime } from "@/utils/formatters";

defineProps<{
  activities?: RecentTrackingActivityItem[];
  loading: boolean;
}>();
</script>

<template>
  <div class="rounded-xl border border-[#E2E8F0] bg-white p-6">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h2 class="text-base font-semibold text-[#0F172A]">
          Recent Tracking Activities
        </h2>
        <p class="mt-0.5 text-xs text-[#64748B]">
          Pembaruan status perjalanan terbaru dari lapangan
        </p>
      </div>

      <RouterLink
        to="/tracking"
        class="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
      >
        Semua Log
        <ArrowRight class="h-3.5 w-3.5" />
      </RouterLink>
    </div>

    <div v-if="loading" class="space-y-4">
      <Skeleton v-for="idx in 4" :key="idx" class="h-14 w-full rounded-lg" />
    </div>

    <div
      v-else-if="!activities || activities.length === 0"
      class="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] py-8 text-center"
    >
      <History class="h-7 w-7 text-[#94A3B8]" />
      <p class="mt-2 text-sm font-medium text-[#0F172A]">
        Belum Ada Aktivitas Tracking
      </p>
      <p class="mt-0.5 text-xs text-[#64748B]">
        Riwayat perubahan status paket akan tercatat di sini.
      </p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="log in activities"
        :key="log.id"
        class="relative border-l-2 border-[#E2E8F0] pl-4"
      >
        <span
          class="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#2563EB]"
        />
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-mono text-xs font-bold text-[#173B63] tabular-nums">
            {{ log.shipment?.awb_number || `Shipment #${log.shipment_id}` }}
          </span>
          <StatusBadge :status="log.status" />
        </div>

        <p class="mt-1 text-xs text-[#0F172A]">
          {{ log.description || `Status diperbarui ke ${log.status}` }}
        </p>

        <div
          class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B]"
        >
          <span v-if="log.updater">Oleh: {{ log.updater.name }}</span>
          <span class="inline-flex items-center gap-1 tabular-nums">
            <Clock class="h-3 w-3" />
            {{ formatDateTime(log.created_at) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>