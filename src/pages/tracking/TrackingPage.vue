<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuery } from "@tanstack/vue-query";
import { Clock, MapPin, Route, Search, User, X } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/common/StatusBadge.vue";
import DataPagination from "@/components/common/DataPagination.vue";
import { fetchTrackingLogs } from "@/services/tracking/trackingService";
import { fetchShipmentFormOptions } from "@/services/shipments/shipmentService";
import { formatDateTime } from "@/utils/formatters";

const router = useRouter();

const page = ref(1);
const search = ref("");
const status = ref("");
const courierId = ref("");
const dateFrom = ref("");
const dateTo = ref("");

const queryParams = computed(() => ({
  page: page.value,
  per_page: 20,
  search: search.value || undefined,
  status: status.value || undefined,
  courier_id: courierId.value || undefined,
  date_from: dateFrom.value || undefined,
  date_to: dateTo.value || undefined,
}));

const { data, isLoading } = useQuery({
  queryKey: ["admin-tracking-logs", queryParams],
  queryFn: () => fetchTrackingLogs(queryParams.value),
});

const { data: formOptions } = useQuery({
  queryKey: ["admin-shipment-form-options"],
  queryFn: fetchShipmentFormOptions,
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
        Tracking Activities
      </h1>
      <p class="mt-1 text-sm text-[#64748B]">
        Pemantauan kronologi pembaruan status pengiriman secara global dan
        real-time.
      </p>
    </div>

    <!-- Filter Bar -->
    <div
      class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6"
    >
      <div class="relative lg:col-span-2">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        />
        <Input
          v-model="search"
          placeholder="Cari No. AWB, lokasi, atau keterangan..."
          class="h-9 border-[#E2E8F0] pl-9 text-xs"
          @update:model-value="page = 1"
        />
      </div>

      <select
        v-model="status"
        class="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
        @change="page = 1"
      >
        <option value="">Semua Status</option>
        <option value="AWB Created">AWB Created</option>
        <option value="Picked Up">Picked Up</option>
        <option value="Manifested">Manifested</option>
        <option value="Received at Destination">Received at Destination</option>
        <option value="Delivered">Delivered</option>
      </select>

      <select
        v-model="courierId"
        class="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
        @change="page = 1"
      >
        <option value="">Semua Kurir</option>
        <option
          v-for="c in formOptions?.couriers || []"
          :key="c.id"
          :value="c.id"
        >
          {{ c.name }}
        </option>
      </select>

      <Input
        v-model="dateFrom"
        type="date"
        class="h-9 border-[#E2E8F0] text-xs"
        @change="page = 1"
      />

      <div class="flex items-center gap-2">
        <Input
          v-model="dateTo"
          type="date"
          class="h-9 border-[#E2E8F0] text-xs"
          @change="page = 1"
        />
        <Button
          v-if="search || status || courierId || dateFrom || dateTo"
          variant="outline"
          size="sm"
          class="h-9 shrink-0 border-[#E2E8F0] px-2.5"
          @click="
            search = '';
            status = '';
            courierId = '';
            dateFrom = '';
            dateTo = '';
            page = 1;
          "
        >
          <X class="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>

    <!-- Timeline List -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div v-if="isLoading" class="space-y-4 p-6">
        <Skeleton v-for="idx in 6" :key="idx" class="h-16 w-full rounded-lg" />
      </div>

      <div
        v-else-if="!data?.data || data.data.length === 0"
        class="flex flex-col items-center justify-center py-14 text-center"
      >
        <Route class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">
          Tidak Ada Aktivitas Tracking
        </p>
        <p class="mt-1 text-xs text-[#64748B]">
          Belum ada catatan pembaruan status yang sesuai dengan filter Anda.
        </p>
      </div>

      <div v-else class="divide-y divide-[#E2E8F0]">
        <div
          v-for="log in data.data"
          :key="log.id"
          class="flex flex-col justify-between gap-3 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
        >
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2.5">
              <button
                v-if="log.shipment"
                type="button"
                class="font-mono text-xs font-bold text-[#173B63] hover:text-[#2563EB] hover:underline tabular-nums"
                @click="router.push(`/shipments/${log.shipment.id}`)"
              >
                {{ log.shipment.awb_number }}
              </button>
              <StatusBadge :status="log.status" />
              <span
                v-if="log.shipment?.recipient_name"
                class="text-xs text-[#64748B]"
              >
                &bull; Penerima: {{ log.shipment.recipient_name }}
              </span>
            </div>

            <p class="text-xs font-medium text-[#0F172A]">
              {{ log.description || `Status diperbarui ke ${log.status}` }}
            </p>

            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#64748B]">
              <span class="inline-flex items-center gap-1">
                <MapPin class="h-3 w-3 text-[#94A3B8]" />
                {{ log.location || "Lokasi tidak tercatat" }}
              </span>
              <span v-if="log.updater" class="inline-flex items-center gap-1">
                <User class="h-3 w-3 text-[#94A3B8]" />
                {{ log.updater.name }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 text-xs text-[#64748B] tabular-nums">
            <Clock class="h-3.5 w-3.5 text-[#94A3B8]" />
            {{ formatDateTime(log.created_at) }}
          </div>
        </div>
      </div>

      <DataPagination :meta="data?.meta" @page-change="(p) => (page = p)" />
    </div>
  </div>
</template>