<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuery } from "@tanstack/vue-query";
import { ArrowLeft, Mail, Phone, Truck } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/common/StatusBadge.vue";
import { fetchCourierDetail } from "@/services/couriers/courierService";
import { formatDateTime } from "@/utils/formatters";

const route = useRoute();
const router = useRouter();
const courierId = computed(() => Number(route.params.id));

const { data, isLoading } = useQuery({
  queryKey: ["admin-courier-detail", courierId],
  queryFn: () => fetchCourierDetail(courierId.value),
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        class="border-[#E2E8F0] bg-white text-xs"
        @click="router.push('/couriers')"
      >
        <ArrowLeft class="mr-1.5 h-3.5 w-3.5" />
        Kembali
      </Button>

      <div v-if="data">
        <h1 class="text-xl font-bold text-[#0F172A]">
          {{ data.courier.name }}
        </h1>
        <p class="font-mono text-xs text-[#64748B]">
          {{ data.courier.courier_code || "-" }}
        </p>
      </div>
    </div>

    <div v-if="isLoading" class="space-y-4">
      <Skeleton class="h-32 w-full rounded-xl" />
      <Skeleton class="h-64 w-full rounded-xl" />
    </div>

    <template v-else-if="data">
      <!-- Profile & Performance Metrics -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:col-span-2 lg:col-span-1">
          <p class="text-xs font-semibold text-[#64748B]">Profil & Armada</p>
          <p class="mt-2 flex items-center gap-1.5 text-xs text-[#0F172A]">
            <Mail class="h-3.5 w-3.5 text-[#64748B]" />
            {{ data.courier.email }}
          </p>
          <p class="mt-1 flex items-center gap-1.5 text-xs text-[#0F172A]">
            <Phone class="h-3.5 w-3.5 text-[#64748B]" />
            {{ data.courier.phone || "-" }}
          </p>
          <p class="mt-1 flex items-center gap-1.5 text-xs text-[#0F172A]">
            <Truck class="h-3.5 w-3.5 text-[#64748B]" />
            {{ data.courier.vehicle_type || "-" }}
            <span v-if="data.courier.plate_number" class="font-mono font-semibold">
              ({{ data.courier.plate_number }})
            </span>
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Total Penugasan</p>
          <p class="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
            {{ data.performance.total_shipments }}
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Berhasil Delivered</p>
          <p class="mt-2 text-2xl font-bold text-emerald-600 tabular-nums">
            {{ data.performance.delivered_shipments }}
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Dalam Proses</p>
          <p class="mt-2 text-2xl font-bold text-blue-600 tabular-nums">
            {{ data.performance.active_shipments }}
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Success Rate</p>
          <p class="mt-2 text-2xl font-bold text-[#1644E8] tabular-nums">
            {{ data.performance.success_rate }}%
          </p>
        </div>
      </div>

      <!-- Assigned Shipments Table -->
      <div class="rounded-xl border border-[#E2E8F0] bg-white">
        <div class="border-b border-[#E2E8F0] px-6 py-4">
          <h2 class="text-base font-semibold text-[#0F172A]">
            Daftar Shipment Ditugaskan
          </h2>
        </div>

        <div
          v-if="!data.assignments || data.assignments.length === 0"
          class="py-10 text-center text-xs text-[#64748B]"
        >
          Kurir ini belum memiliki riwayat penugasan shipment.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr
                class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]"
              >
                <th class="px-6 py-3">No. Resi</th>
                <th class="px-4 py-3">Penerima</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-6 py-3 text-right">Tanggal</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E2E8F0]">
              <tr
                v-for="shp in data.assignments"
                :key="shp.id"
                class="hover:bg-slate-50/80"
              >
                <td class="whitespace-nowrap px-6 py-3.5">
                  <button
                    type="button"
                    class="font-mono text-xs font-bold text-[#1644E8] hover:underline"
                    @click="router.push(`/shipments/${shp.id}`)"
                  >
                    {{ shp.awb_number }}
                  </button>
                </td>
                <td class="px-4 py-3.5">
                  <p class="text-xs font-semibold text-[#0F172A]">
                    {{ shp.recipient_name }}
                  </p>
                  <p class="line-clamp-1 max-w-sm text-[11px] text-[#64748B]">
                    {{ shp.destination_address }}
                  </p>
                </td>
                <td class="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge :status="shp.status" />
                </td>
                <td class="whitespace-nowrap px-6 py-3.5 text-right text-xs text-[#64748B] tabular-nums">
                  {{ formatDateTime(shp.created_at) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>