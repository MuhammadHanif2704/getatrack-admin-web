<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuery } from "@tanstack/vue-query";
import {
  BarChart3,
  CheckCircle2,
  Download,
  Package,
  Scale,
  Truck,
  Users,
  X,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import DataPagination from "@/components/common/DataPagination.vue";
import {
  downloadShipmentReportCsv,
  fetchShipmentReport,
} from "@/services/reports/reportService";
import { fetchShipmentFormOptions } from "@/services/shipments/shipmentService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import { formatDateTime } from "@/utils/formatters";

const router = useRouter();
const { toastSuccess, toastError } = useToast();

const page = ref(1);
const dateFrom = ref("");
const dateTo = ref("");
const status = ref("");
const serviceType = ref("");
const courierId = ref("");
const isExporting = ref(false);

const queryParams = computed(() => ({
  page: page.value,
  per_page: 15,
  date_from: dateFrom.value || undefined,
  date_to: dateTo.value || undefined,
  status: status.value || undefined,
  service_type: serviceType.value || undefined,
  courier_id: courierId.value || undefined,
}));

const { data: reportResponse, isLoading } = useQuery({
  queryKey: ["admin-shipment-report", queryParams],
  queryFn: () => fetchShipmentReport(queryParams.value),
});

const { data: formOptions } = useQuery({
  queryKey: ["admin-shipment-form-options"],
  queryFn: fetchShipmentFormOptions,
});

const summary = computed(
  () =>
    reportResponse.value?.data.summary || {
      total_shipments: 0,
      delivered_shipments: 0,
      in_progress_shipments: 0,
      pending_pickup_shipments: 0,
      total_weight_kg: 0,
      delivery_rate: 0,
    },
);

const serviceBreakdown = computed(
  () => reportResponse.value?.data.service_breakdown || [],
);
const courierBreakdown = computed(
  () => reportResponse.value?.data.courier_breakdown || [],
);
const shipments = computed(() => reportResponse.value?.data.shipments || []);

const hasActiveFilters = computed(() =>
  Boolean(
    dateFrom.value ||
      dateTo.value ||
      status.value ||
      serviceType.value ||
      courierId.value,
  ),
);

function applyDatePreset(preset: "today" | "7days" | "month" | "all") {
  const now = new Date();
  const formatYmd = (d: Date) => d.toISOString().slice(0, 10);

  if (preset === "all") {
    dateFrom.value = "";
    dateTo.value = "";
  } else if (preset === "today") {
    const todayStr = formatYmd(now);
    dateFrom.value = todayStr;
    dateTo.value = todayStr;
  } else if (preset === "7days") {
    const past = new Date(now);
    past.setDate(now.getDate() - 6);
    dateFrom.value = formatYmd(past);
    dateTo.value = formatYmd(now);
  } else if (preset === "month") {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    dateFrom.value = formatYmd(firstDay);
    dateTo.value = formatYmd(now);
  }
  page.value = 1;
}

function resetFilters() {
  dateFrom.value = "";
  dateTo.value = "";
  status.value = "";
  serviceType.value = "";
  courierId.value = "";
  page.value = 1;
}

async function handleExportCsv() {
  try {
    isExporting.value = true;
    await downloadShipmentReportCsv({
      date_from: dateFrom.value || undefined,
      date_to: dateTo.value || undefined,
      status: status.value || undefined,
      service_type: serviceType.value || undefined,
      courier_id: courierId.value || undefined,
    });
    toastSuccess("File CSV laporan berhasil diunduh");
  } catch (err) {
    toastError("Gagal mengekspor laporan", extractApiError(err));
  } finally {
    isExporting.value = false;
  }
}

function normalizeStatus(val?: string) {
  return (val || "").toLowerCase().trim().replace(/\s+/g, "_");
}

function statusBadgeClass(val?: string) {
  switch (normalizeStatus(val)) {
    case "awb_created":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "picked_up":
      return "bg-red-100 text-red-700 border-red-200";
    case "manifested":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "received_at_destination":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "delivered":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
          Reports & Analitik
        </h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Rekapitulasi kinerja pengiriman, produktivitas kurir, dan ekspor laporan operasional.
        </p>
      </div>

      <Button
        size="sm"
        :disabled="isExporting || isLoading"
        class="self-start bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43] sm:self-auto"
        @click="handleExportCsv"
      >
        <Download class="mr-2 h-4 w-4" />
        {{ isExporting ? "Menyiapkan CSV..." : "Export CSV (Excel)" }}
      </Button>
    </div>

    <!-- Filter & Quick Date Presets -->
    <div class="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <span class="text-xs font-semibold text-[#64748B]">Periode Cepat:</span>
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            class="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:bg-slate-100"
            @click="applyDatePreset('today')"
          >
            Hari Ini
          </button>
          <button
            type="button"
            class="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:bg-slate-100"
            @click="applyDatePreset('7days')"
          >
            7 Hari Terakhir
          </button>
          <button
            type="button"
            class="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:bg-slate-100"
            @click="applyDatePreset('month')"
          >
            Bulan Ini
          </button>
          <button
            type="button"
            class="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:bg-slate-100"
            @click="applyDatePreset('all')"
          >
            Semua Waktu
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div class="sm:col-span-2">
          <label class="mb-1 block text-[11px] font-semibold text-[#64748B]">
            Dari Tanggal
          </label>
          <Input
            v-model="dateFrom"
            type="date"
            class="h-9 border-[#E2E8F0] text-xs"
            @update:model-value="page = 1"
          />
        </div>

        <div class="sm:col-span-2">
          <label class="mb-1 block text-[11px] font-semibold text-[#64748B]">
            Sampai Tanggal
          </label>
          <Input
            v-model="dateTo"
            type="date"
            class="h-9 border-[#E2E8F0] text-xs"
            @update:model-value="page = 1"
          />
        </div>

        <div class="sm:col-span-3">
          <label class="mb-1 block text-[11px] font-semibold text-[#64748B]">
            Status Pengiriman
          </label>
          <select
            v-model="status"
            class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            @change="page = 1"
          >
            <option value="">Semua Status</option>
            <option value="awb_created">AWB Created</option>
            <option value="picked_up">Picked Up</option>
            <option value="manifested">Manifested</option>
            <option value="received_at_destination">Received at Destination</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        <div class="sm:col-span-2">
          <label class="mb-1 block text-[11px] font-semibold text-[#64748B]">
            Jenis Layanan
          </label>
          <select
            v-model="serviceType"
            class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            @change="page = 1"
          >
            <option value="">Semua Layanan</option>
            <option
              v-for="srv in formOptions?.service_types || []"
              :key="srv.value"
              :value="srv.value"
            >
              {{ srv.label }}
            </option>
          </select>
        </div>

        <div class="flex items-end gap-2 sm:col-span-3">
          <div class="w-full">
            <label class="mb-1 block text-[11px] font-semibold text-[#64748B]">
              Kurir Bertugas
            </label>
            <select
              v-model="courierId"
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
              @change="page = 1"
            >
              <option value="">Semua Kurir</option>
              <option value="unassigned">Belum Ditugaskan</option>
              <option
                v-for="c in formOptions?.couriers || []"
                :key="c.id"
                :value="c.id"
              >
                {{ c.name }}
              </option>
            </select>
          </div>

          <Button
            v-if="hasActiveFilters"
            variant="outline"
            size="sm"
            class="h-9 shrink-0 border-[#E2E8F0] px-2.5"
            title="Reset Filter"
            @click="resetFilters"
          >
            <X class="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>

    <!-- KPI Cards -->
    <div v-if="isLoading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Skeleton v-for="idx in 4" :key="idx" class="h-28 rounded-xl" />
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-[#64748B]">Total Pengiriman</span>
          <div class="rounded-lg bg-slate-100 p-2 text-[#173B63]">
            <Package class="h-4 w-4" />
          </div>
        </div>
        <p class="mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
          {{ summary.total_shipments }}
        </p>
        <p class="mt-1 text-[11px] text-[#64748B]">
          {{ summary.pending_pickup_shipments }} menunggu penjemputan
        </p>
      </div>

      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-[#64748B]">Berhasil Terkirim</span>
          <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700">
            <CheckCircle2 class="h-4 w-4" />
          </div>
        </div>
        <p class="mt-3 text-2xl font-bold text-emerald-700 tabular-nums">
          {{ summary.delivered_shipments }}
        </p>
        <p class="mt-1 text-[11px] font-medium text-emerald-700 tabular-nums">
          SLA Delivery Rate: {{ summary.delivery_rate }}%
        </p>
      </div>

      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-[#64748B]">Dalam Perjalanan</span>
          <div class="rounded-lg bg-blue-50 p-2 text-blue-700">
            <Truck class="h-4 w-4" />
          </div>
        </div>
        <p class="mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
          {{ summary.in_progress_shipments }}
        </p>
        <p class="mt-1 text-[11px] text-[#64748B]">
          Picked Up, Manifested & Hub Tujuan
        </p>
      </div>

      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-[#64748B]">Total Tonase / Berat</span>
          <div class="rounded-lg bg-amber-50 p-2 text-amber-700">
            <Scale class="h-4 w-4" />
          </div>
        </div>
        <p class="mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
          {{ summary.total_weight_kg }} <span class="text-sm font-semibold">kg</span>
        </p>
        <p class="mt-1 text-[11px] text-[#64748B]">
          Akumulasi berat seluruh resi terfilter
        </p>
      </div>
    </div>

    <!-- Rekap Performa Kurir & Distribusi Layanan -->
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <!-- Tabel Kinerja Kurir -->
      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-8">
        <div class="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
          <Users class="h-4 w-4" />
          Rekapitulasi Kinerja Kurir
        </div>

        <div v-if="isLoading" class="space-y-2.5">
          <Skeleton v-for="idx in 3" :key="idx" class="h-10 w-full rounded-md" />
        </div>

        <div
          v-else-if="courierBreakdown.length === 0"
          class="py-8 text-center text-xs text-[#64748B]"
        >
          Belum ada data penugasan kurir pada periode ini.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-[#E2E8F0] bg-[#F8FAFC] font-semibold uppercase tracking-wider text-[#64748B]">
                <th class="px-3.5 py-2.5">Kurir</th>
                <th class="px-3 py-2.5 text-center">Total Resi</th>
                <th class="px-3 py-2.5 text-center">Delivered</th>
                <th class="px-3 py-2.5 text-center">Aktif</th>
                <th class="px-3 py-2.5 text-right">Berat (kg)</th>
                <th class="px-3.5 py-2.5 text-right">Success Rate</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E2E8F0]">
              <tr
                v-for="row in courierBreakdown"
                :key="row.courier_id"
                class="hover:bg-slate-50/70"
              >
                <td class="px-3.5 py-2.5">
                  <p class="font-semibold text-[#0F172A]">{{ row.courier_name }}</p>
                  <p class="text-[11px] text-[#64748B]">
                    {{ row.courier_code || "-" }}
                    <span v-if="row.vehicle_info"> • {{ row.vehicle_info }}</span>
                  </p>
                </td>
                <td class="px-3 py-2.5 text-center font-bold text-[#0F172A] tabular-nums">
                  {{ row.total_shipments }}
                </td>
                <td class="px-3 py-2.5 text-center font-semibold text-emerald-700 tabular-nums">
                  {{ row.delivered_count }}
                </td>
                <td class="px-3 py-2.5 text-center text-[#64748B] tabular-nums">
                  {{ row.active_count }}
                </td>
                <td class="px-3 py-2.5 text-right font-medium text-[#0F172A] tabular-nums">
                  {{ row.total_weight_kg }} kg
                </td>
                <td class="px-3.5 py-2.5 text-right tabular-nums">
                  <span
                    :class="[
                      'inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold',
                      row.success_rate >= 80
                        ? 'bg-emerald-50 text-emerald-700'
                        : row.success_rate >= 50
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-slate-100 text-slate-700',
                    ]"
                  >
                    {{ row.success_rate }}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Distribusi Jenis Layanan -->
      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4">
        <div class="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
          <BarChart3 class="h-4 w-4" />
          Distribusi Layanan
        </div>

        <div v-if="isLoading" class="space-y-3">
          <Skeleton v-for="idx in 3" :key="idx" class="h-12 w-full rounded-md" />
        </div>

        <div
          v-else-if="serviceBreakdown.length === 0"
          class="py-8 text-center text-xs text-[#64748B]"
        >
          Belum ada data layanan pengiriman.
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="srv in serviceBreakdown"
            :key="srv.service_type"
            class="space-y-1.5"
          >
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-[#0F172A]">{{ srv.label }}</span>
              <span class="text-[#64748B] tabular-nums">
                {{ srv.total }} resi ({{ srv.percentage }}%)
              </span>
            </div>
            <div class="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                class="h-full rounded-full bg-[#173B63] transition-all"
                :style="{ width: `${srv.percentage}%` }"
              />
            </div>
            <p class="text-[11px] text-[#64748B] tabular-nums">
              Total muatan: {{ srv.total_weight_kg }} kg
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabel Rincian Laporan Pengiriman -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div class="border-b border-[#E2E8F0] px-6 py-4">
        <h2 class="text-sm font-bold text-[#0F172A]">
          Rincian Data Pengiriman
        </h2>
        <p class="text-xs text-[#64748B]">
          Daftar lengkap transaksi resi sesuai filter laporan yang dipilih.
        </p>
      </div>

      <div v-if="isLoading" class="space-y-3 p-6">
        <Skeleton v-for="idx in 5" :key="idx" class="h-11 w-full rounded-md" />
      </div>

      <div
        v-else-if="shipments.length === 0"
        class="flex flex-col items-center justify-center py-12 text-center"
      >
        <Package class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">
          Tidak Ada Data Laporan
        </p>
        <p class="mt-1 text-xs text-[#64748B]">
          Coba ubah rentang tanggal atau kriteria filter di atas.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <th class="px-6 py-3.5">No. Resi (AWB)</th>
              <th class="px-4 py-3.5">Tanggal Dibuat</th>
              <th class="px-4 py-3.5">Pengirim & Penerima</th>
              <th class="px-4 py-3.5">Layanan & Berat</th>
              <th class="px-4 py-3.5">Kurir</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5">Waktu Terkirim</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E2E8F0]">
            <tr
              v-for="item in shipments"
              :key="item.id"
              class="hover:bg-slate-50/80"
            >
              <td class="whitespace-nowrap px-6 py-3.5">
                <button
                  type="button"
                  class="font-mono text-xs font-bold text-[#173B63] hover:underline tabular-nums"
                  @click="router.push(`/shipments/${item.id}`)"
                >
                  {{ item.awb_number }}
                </button>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#64748B] tabular-nums">
                {{ formatDateTime(item.created_at) }}
              </td>
              <td class="max-w-[240px] px-4 py-3.5">
                <p class="truncate text-xs font-semibold text-[#0F172A]">
                  {{ item.sender_name }} &rarr; {{ item.recipient_name }}
                </p>
                <p class="truncate text-[11px] text-[#64748B]">
                  {{ item.destination_address }}
                </p>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs">
                <span class="font-medium text-[#0F172A]">{{ item.service_type_label }}</span>
                <span class="text-[#64748B] tabular-nums"> • {{ item.weight_kg }} kg</span>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
                {{ item.courier ? item.courier.name : "Belum ditugaskan" }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5">
                <span
                  :class="[
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    statusBadgeClass(item.status),
                  ]"
                >
                  <span class="h-1.5 w-1.5 rounded-full bg-current" />
                  {{ item.status_label }}
                </span>
              </td>
              <td class="whitespace-nowrap px-6 py-3.5 text-xs text-[#64748B] tabular-nums">
                {{ item.delivered_at ? formatDateTime(item.delivered_at) : "-" }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DataPagination :meta="reportResponse?.meta" @page-change="(p) => (page = p)" />
    </div>
  </div>
</template>