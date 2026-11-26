<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  ClipboardList,
  Eye,
  Plus,
  Search,
  X,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import DataPagination from "@/components/common/DataPagination.vue";
import ManifestFormDialog from "@/components/manifests/ManifestFormDialog.vue";
import {
  createManifest,
  fetchManifests,
} from "@/services/manifests/manifestService";
import { fetchShipmentFormOptions } from "@/services/shipments/shipmentService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import type { CreateManifestPayload } from "@/types/operational";
import { formatShortDate } from "@/utils/formatters";

const router = useRouter();
const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const page = ref(1);
const search = ref("");
const status = ref("");
const courierId = ref("");

const queryParams = computed(() => ({
  page: page.value,
  per_page: 15,
  search: search.value || undefined,
  status: status.value || undefined,
  courier_id: courierId.value || undefined,
}));

const { data, isLoading } = useQuery({
  queryKey: ["admin-manifests", queryParams],
  queryFn: () => fetchManifests(queryParams.value),
});

const { data: formOptions } = useQuery({
  queryKey: ["admin-shipment-form-options"],
  queryFn: fetchShipmentFormOptions,
});

const isCreateOpen = ref(false);

const createMutation = useMutation({
  mutationFn: (payload: CreateManifestPayload) => createManifest(payload),
  onSuccess: () => {
    toastSuccess("Manifest baru berhasil diterbitkan");
    isCreateOpen.value = false;
    queryClient.invalidateQueries({ queryKey: ["admin-manifests"] });
  },
  onError: (err) => {
    toastError("Gagal membuat manifest", extractApiError(err));
  },
});

function manifestStatusBadgeClass(val: string) {
  if (val === "open") return "bg-blue-50 text-blue-700 border-blue-200";
  if (val === "in_transit") return "bg-orange-50 text-orange-700 border-orange-200";
  return "bg-emerald-50 text-emerald-700 border-emerald-200";
}

function manifestStatusLabel(val: string) {
  if (val === "open") return "Open";
  if (val === "in_transit") return "In Transit";
  if (val === "closed") return "Closed / Selesai";
  return val;
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
          Manifests
        </h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Kelola surat jalan, pengelompokan daftar muatan kurir, dan progres
          verifikasi scan barcode.
        </p>
      </div>

      <Button
        size="sm"
        class="self-start bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43] sm:self-auto"
        @click="isCreateOpen = true"
      >
        <Plus class="mr-2 h-4 w-4" />
        Buat Manifest
      </Button>
    </div>

    <!-- Filter Bar -->
    <div
      class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-4"
    >
      <div class="relative sm:col-span-2">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        />
        <Input
          v-model="search"
          placeholder="Cari nomor manifest atau hub asal/tujuan..."
          class="h-9 border-[#E2E8F0] pl-9 text-xs"
          @update:model-value="page = 1"
        />
      </div>

      <select
        v-model="status"
        class="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
        @change="page = 1"
      >
        <option value="">Semua Status Manifest</option>
        <option value="open">Open</option>
        <option value="in_transit">In Transit</option>
        <option value="closed">Closed</option>
      </select>

      <div class="flex items-center gap-2">
        <select
          v-model="courierId"
          class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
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

        <Button
          v-if="search || status || courierId"
          variant="outline"
          size="sm"
          class="h-9 shrink-0 border-[#E2E8F0] px-2.5"
          @click="
            search = '';
            status = '';
            courierId = '';
            page = 1;
          "
        >
          <X class="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div v-if="isLoading" class="space-y-3 p-6">
        <Skeleton v-for="idx in 5" :key="idx" class="h-11 w-full rounded-md" />
      </div>

      <div
        v-else-if="!data?.data || data.data.length === 0"
        class="flex flex-col items-center justify-center py-14 text-center"
      >
        <ClipboardList class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">
          Belum Ada Data Manifest
        </p>
        <p class="mt-1 text-xs text-[#64748B]">
          Buat manifest baru untuk mengelompokkan pengiriman bagi kurir lapangan.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr
              class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              <th class="px-6 py-3.5">No. Manifest</th>
              <th class="px-4 py-3.5">Rute Hub</th>
              <th class="px-4 py-3.5">Kurir</th>
              <th class="px-4 py-3.5">Tanggal</th>
              <th class="px-4 py-3.5">Progres Scan</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E2E8F0]">
            <tr
              v-for="item in data.data"
              :key="item.id"
              class="transition-colors hover:bg-slate-50/80"
            >
              <td class="whitespace-nowrap px-6 py-3.5">
                <button
                  type="button"
                  class="font-mono text-xs font-bold text-[#173B63] hover:text-[#2563EB] hover:underline tabular-nums"
                  @click="router.push(`/manifests/${item.id}`)"
                >
                  {{ item.manifest_number }}
                </button>
              </td>
              <td class="px-4 py-3.5 text-xs text-[#0F172A]">
                {{ item.origin_hub }} &rarr; {{ item.destination_hub }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[#0F172A]">
                {{ item.courier?.name || "-" }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#64748B] tabular-nums">
                {{ formatShortDate(item.manifest_date) }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums">
                <span class="font-semibold text-[#0F172A]">
                  {{ item.scanned_shipments }} / {{ item.total_shipments }}
                </span>
                <span class="text-[#64748B]"> paket</span>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5">
                <span
                  :class="[
                    'inline-flex rounded-md border px-2.5 py-0.5 text-xs font-medium',
                    manifestStatusBadgeClass(item.status),
                  ]"
                >
                  {{ manifestStatusLabel(item.status) }}
                </span>
              </td>
              <td class="whitespace-nowrap px-6 py-3.5 text-right">
                <Button
                  variant="outline"
                  size="sm"
                  class="h-8 border-[#E2E8F0] text-xs"
                  @click="router.push(`/manifests/${item.id}`)"
                >
                  <Eye class="mr-1.5 h-3.5 w-3.5" />
                  Detail
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DataPagination :meta="data?.meta" @page-change="(p) => (page = p)" />
    </div>

    <ManifestFormDialog
      v-model:open="isCreateOpen"
      :couriers="formOptions?.couriers || []"
      :submitting="createMutation.isPending.value"
      @submit="(payload) => createMutation.mutate(payload)"
    />
  </div>
</template>