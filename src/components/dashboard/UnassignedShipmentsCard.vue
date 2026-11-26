<script setup lang="ts">
import { RouterLink } from "vue-router";
import { AlertCircle, ArrowRight, CheckCircle2, MapPin } from "lucide-vue-next";
import StatusBadge from "@/components/common/StatusBadge.vue";
import { Skeleton } from "@/components/ui/skeleton";
import type { UnassignedShipmentItem } from "@/types/dashboard";
import { formatDateTime } from "@/utils/formatters";

defineProps<{
  shipments?: UnassignedShipmentItem[];
  totalUnassigned: number;
  loading: boolean;
}>();
</script>

<template>
  <div class="rounded-xl border border-[#E2E8F0] bg-white p-6">
    <div class="mb-4 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600"
        >
          <AlertCircle class="h-4 w-4" />
        </div>
        <div>
          <h2 class="text-base font-semibold text-[#0F172A]">
            Perlu Penugasan Kurir
          </h2>
          <p class="text-xs text-[#64748B]">
            {{ totalUnassigned }} resi belum memiliki kurir bertugas
          </p>
        </div>
      </div>

      <RouterLink
        to="/shipments"
        class="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
      >
        Kelola
        <ArrowRight class="h-3.5 w-3.5" />
      </RouterLink>
    </div>

    <div v-if="loading" class="space-y-3">
      <Skeleton v-for="idx in 3" :key="idx" class="h-16 w-full rounded-lg" />
    </div>

    <div
      v-else-if="!shipments || shipments.length === 0"
      class="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] py-8 text-center"
    >
      <CheckCircle2 class="h-7 w-7 text-emerald-600" />
      <p class="mt-2 text-sm font-medium text-[#0F172A]">
        Semua Resi Sudah Ditugaskan
      </p>
      <p class="mt-0.5 text-xs text-[#64748B]">
        Tidak ada antrean paket yang menunggu penetapan kurir.
      </p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="item in shipments"
        :key="item.id"
        class="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-bold text-[#173B63] tabular-nums">
            {{ item.awb_number }}
          </span>
          <StatusBadge :status="item.status" />
        </div>

        <p class="mt-1.5 text-xs font-semibold text-[#0F172A]">
          {{ item.recipient_name }}
          <span class="font-normal text-[#64748B]">({{ item.service_type }})</span>
        </p>

        <div class="mt-1 flex items-start gap-1.5 text-[11px] text-[#64748B]">
          <MapPin class="mt-0.5 h-3 w-3 shrink-0 text-[#94A3B8]" />
          <span class="line-clamp-1">{{ item.destination_address }}</span>
        </div>

        <p class="mt-1.5 text-[11px] text-[#94A3B8]">
          Dibuat: {{ formatDateTime(item.created_at) }}
        </p>
      </div>
    </div>
  </div>
</template>