<script setup lang="ts">
import { RouterLink } from "vue-router";
import { ArrowRight, PackageOpen } from "lucide-vue-next";
import StatusBadge from "@/components/common/StatusBadge.vue";
import { Skeleton } from "@/components/ui/skeleton";
import type { RecentShipmentItem } from "@/types/dashboard";
import { formatDateTime } from "@/utils/formatters";

defineProps<{
  shipments?: RecentShipmentItem[];
  loading: boolean;
}>();
</script>

<template>
  <div class="rounded-xl border border-[#E2E8F0] bg-white">
    <div
      class="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4"
    >
      <div>
        <h2 class="text-base font-semibold text-[#0F172A]">
          Recent Shipments
        </h2>
        <p class="mt-0.5 text-xs text-[#64748B]">
          Daftar pengiriman terbaru yang masuk ke sistem
        </p>
      </div>

      <RouterLink
        to="/shipments"
        class="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
      >
        Lihat Semua
        <ArrowRight class="h-3.5 w-3.5" />
      </RouterLink>
    </div>

    <div v-if="loading" class="space-y-3 p-6">
      <Skeleton v-for="idx in 5" :key="idx" class="h-10 w-full rounded-md" />
    </div>

    <div
      v-else-if="!shipments || shipments.length === 0"
      class="flex flex-col items-center justify-center py-12 text-center"
    >
      <PackageOpen class="h-8 w-8 text-[#94A3B8]" />
      <p class="mt-2 text-sm font-medium text-[#0F172A]">
        Belum Ada Data Pengiriman
      </p>
      <p class="mt-0.5 text-xs text-[#64748B]">
        Resi yang dibuat admin akan otomatis muncul di tabel ini.
      </p>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead>
          <tr
            class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]"
          >
            <th class="px-6 py-3">No. Resi (AWB)</th>
            <th class="px-4 py-3">Penerima</th>
            <th class="px-4 py-3">Layanan</th>
            <th class="px-4 py-3">Kurir</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-6 py-3 text-right">Waktu</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#E2E8F0]">
          <tr
            v-for="item in shipments"
            :key="item.id"
            class="transition-colors hover:bg-slate-50/80"
          >
            <td class="whitespace-nowrap px-6 py-3.5">
              <span class="font-mono text-xs font-bold text-[#173B63] tabular-nums">
                {{ item.awb_number }}
              </span>
            </td>
            <td class="px-4 py-3.5">
              <p class="text-xs font-semibold text-[#0F172A]">
                {{ item.recipient_name }}
              </p>
              <p class="line-clamp-1 max-w-[220px] text-[11px] text-[#64748B]">
                {{ item.destination_address }}
              </p>
            </td>
            <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
              {{ item.service_type }}
              <span class="text-[#64748B] tabular-nums">
                ({{ item.weight_kg }} kg)
              </span>
            </td>
            <td class="whitespace-nowrap px-4 py-3.5 text-xs">
              <span v-if="item.courier" class="font-medium text-[#0F172A]">
                {{ item.courier.name }}
              </span>
              <span
                v-else
                class="inline-flex rounded bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700"
              >
                Belum ditugaskan
              </span>
            </td>
            <td class="whitespace-nowrap px-4 py-3.5">
              <StatusBadge :status="item.status" />
            </td>
            <td
              class="whitespace-nowrap px-6 py-3.5 text-right text-xs text-[#64748B] tabular-nums"
            >
              {{ formatDateTime(item.created_at) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>