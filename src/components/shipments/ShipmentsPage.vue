<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  Eye,
  MoreHorizontal,
  PackageOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import StatusBadge from "@/components/common/StatusBadge.vue";
import DataPagination from "@/components/common/DataPagination.vue";
import ConfirmDialog from "@/components/common/ConfirmDialog.vue";
import ShipmentFormDialog from "@/components/shipments/ShipmentFormDialog.vue";
import AssignCourierDialog from "@/components/shipments/AssignCourierDialog.vue";
import {
  assignShipmentCourier,
  createShipment,
  deleteShipment,
  fetchShipmentFormOptions,
  fetchShipments,
  updateShipment,
} from "@/services/shipments/shipmentService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import type { ShipmentFormPayload, ShipmentItem } from "@/types/operational";
import { formatDateTime } from "@/utils/formatters";

const router = useRouter();
const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const STATUS_TABS = [
  { label: "Semua Status", value: "" },
  { label: "AWB Created", value: "AWB Created" },
  { label: "Picked Up", value: "Picked Up" },
  { label: "Manifested", value: "Manifested" },
  { label: "Received at Destination", value: "Received at Destination" },
  { label: "Delivered", value: "Delivered" },
];

const page = ref(1);
const search = ref("");
const selectedStatus = ref("");
const selectedCourierId = ref("");
const dateFrom = ref("");
const dateTo = ref("");

const queryParams = computed(() => ({
  page: page.value,
  per_page: 15,
  search: search.value || undefined,
  status: selectedStatus.value || undefined,
  courier_id: selectedCourierId.value || undefined,
  date_from: dateFrom.value || undefined,
  date_to: dateTo.value || undefined,
}));

const { data, isLoading } = useQuery({
  queryKey: ["admin-shipments", queryParams],
  queryFn: () => fetchShipments(queryParams.value),
});

const { data: formOptions } = useQuery({
  queryKey: ["admin-shipment-form-options"],
  queryFn: fetchShipmentFormOptions,
});

const isFormOpen = ref(false);
const editingShipment = ref<ShipmentItem | null>(null);

const isAssignOpen = ref(false);
const assigningShipment = ref<ShipmentItem | null>(null);

const isDeleteOpen = ref(false);
const deletingShipment = ref<ShipmentItem | null>(null);

const saveMutation = useMutation({
  mutationFn: async (payload: ShipmentFormPayload) => {
    if (editingShipment.value) {
      return updateShipment(editingShipment.value.id, payload);
    }
    return createShipment(payload);
  },
  onSuccess: () => {
    toastSuccess(
      editingShipment.value
        ? "Resi berhasil diperbarui"
        : "Resi baru berhasil diterbitkan"
    );
    isFormOpen.value = false;
    editingShipment.value = null;
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard-overview"] });
  },
  onError: (err) => {
    toastError("Gagal menyimpan shipment", extractApiError(err));
  },
});

const assignMutation = useMutation({
  mutationFn: ({ id, courierId }: { id: number; courierId: number }) =>
    assignShipmentCourier(id, courierId),
  onSuccess: () => {
    toastSuccess("Penugasan kurir berhasil disimpan");
    isAssignOpen.value = false;
    assigningShipment.value = null;
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard-overview"] });
  },
  onError: (err) => {
    toastError("Gagal menugaskan kurir", extractApiError(err));
  },
});

const deleteMutation = useMutation({
  mutationFn: (id: number) => deleteShipment(id),
  onSuccess: () => {
    toastSuccess("Shipment berhasil dibatalkan dan dihapus");
    isDeleteOpen.value = false;
    deletingShipment.value = null;
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard-overview"] });
  },
  onError: (err) => {
    toastError("Tidak dapat menghapus shipment", extractApiError(err));
  },
});

function openCreateDialog() {
  editingShipment.value = null;
  isFormOpen.value = true;
}

function openEditDialog(item: ShipmentItem) {
  editingShipment.value = item;
  isFormOpen.value = true;
}

function openAssignDialog(item: ShipmentItem) {
  assigningShipment.value = item;
  isAssignOpen.value = true;
}

function openDeleteDialog(item: ShipmentItem) {
  deletingShipment.value = item;
  isDeleteOpen.value = true;
}

function resetFilters() {
  search.value = "";
  selectedStatus.value = "";
  selectedCourierId.value = "";
  dateFrom.value = "";
  dateTo.value = "";
  page.value = 1;
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
          Shipments
        </h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Kelola daftar resi AWB, penugasan kurir, dan verifikasi pengiriman.
        </p>
      </div>

      <Button
        size="sm"
        class="self-start bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43] sm:self-auto"
        @click="openCreateDialog"
      >
        <Plus class="mr-2 h-4 w-4" />
        Tambah Shipment
      </Button>
    </div>

    <!-- Status Filter Tabs -->
    <div class="flex flex-wrap gap-1.5 border-b border-[#E2E8F0] pb-3">
      <button
        v-for="tab in STATUS_TABS"
        :key="tab.value"
        type="button"
        :class="[
          'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
          selectedStatus === tab.value
            ? 'bg-[#173B63] text-white'
            : 'bg-white text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]',
        ]"
        @click="
          selectedStatus = tab.value;
          page = 1;
        "
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div
      class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div class="relative lg:col-span-2">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        />
        <Input
          v-model="search"
          placeholder="Cari No. AWB, nama pengirim, atau penerima..."
          class="h-9 border-[#E2E8F0] pl-9 text-xs"
          @update:model-value="page = 1"
        />
      </div>

      <select
        v-model="selectedCourierId"
        class="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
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

      <Input
        v-model="dateFrom"
        type="date"
        title="Dari Tanggal"
        class="h-9 border-[#E2E8F0] text-xs"
        @change="page = 1"
      />

      <div class="flex items-center gap-2">
        <Input
          v-model="dateTo"
          type="date"
          title="Sampai Tanggal"
          class="h-9 border-[#E2E8F0] text-xs"
          @change="page = 1"
        />
        <Button
          v-if="search || selectedStatus || selectedCourierId || dateFrom || dateTo"
          type="button"
          variant="outline"
          size="sm"
          title="Reset Filter"
          class="h-9 shrink-0 border-[#E2E8F0] px-2.5"
          @click="resetFilters"
        >
          <X class="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>

    <!-- Shipments Table -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div v-if="isLoading" class="space-y-3 p-6">
        <Skeleton v-for="idx in 6" :key="idx" class="h-11 w-full rounded-md" />
      </div>

      <div
        v-else-if="!data?.data || data.data.length === 0"
        class="flex flex-col items-center justify-center py-14 text-center"
      >
        <PackageOpen class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">
          Tidak Ada Data Shipment
        </p>
        <p class="mt-1 text-xs text-[#64748B]">
          Belum ada resi yang sesuai dengan kriteria pencarian atau filter Anda.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr
              class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              <th class="px-6 py-3.5">No. Resi (AWB)</th>
              <th class="px-4 py-3.5">Pengirim</th>
              <th class="px-4 py-3.5">Penerima & Tujuan</th>
              <th class="px-4 py-3.5">Layanan</th>
              <th class="px-4 py-3.5">Kurir</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-4 py-3.5">Tanggal</th>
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
                  @click="router.push(`/shipments/${item.id}`)"
                >
                  {{ item.awb_number }}
                </button>
              </td>
              <td class="px-4 py-3.5">
                <p class="text-xs font-medium text-[#0F172A]">
                  {{ item.sender_name }}
                </p>
                <p class="text-[11px] text-[#64748B]">{{ item.sender_phone }}</p>
              </td>
              <td class="px-4 py-3.5">
                <p class="text-xs font-semibold text-[#0F172A]">
                  {{ item.recipient_name }}
                </p>
                <p class="line-clamp-1 max-w-[230px] text-[11px] text-[#64748B]">
                  {{ item.destination_address }}
                </p>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
                {{ item.service_label || item.service_type }}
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
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#64748B] tabular-nums">
                {{ formatDateTime(item.created_at) }}
              </td>
              <td class="whitespace-nowrap px-6 py-3.5 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="sm" class="h-8 w-8 p-0">
                      <MoreHorizontal class="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" class="w-44">
                    <DropdownMenuItem
                      class="cursor-pointer text-xs"
                      @click="router.push(`/shipments/${item.id}`)"
                    >
                      <Eye class="mr-2 h-3.5 w-3.5" />
                      Detail & Audit POD
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      v-if="item.status !== 'Delivered'"
                      class="cursor-pointer text-xs"
                      @click="openAssignDialog(item)"
                    >
                      <UserCheck class="mr-2 h-3.5 w-3.5" />
                      Assign Kurir
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      v-if="item.status !== 'Delivered'"
                      class="cursor-pointer text-xs"
                      @click="openEditDialog(item)"
                    >
                      <Pencil class="mr-2 h-3.5 w-3.5" />
                      Edit Shipment
                    </DropdownMenuItem>
                    <DropdownMenuSeparator v-if="item.status === 'AWB Created'" />
                    <DropdownMenuItem
                      v-if="item.status === 'AWB Created'"
                      class="cursor-pointer text-xs text-red-600 focus:text-red-600"
                      @click="openDeleteDialog(item)"
                    >
                      <Trash2 class="mr-2 h-3.5 w-3.5" />
                      Batalkan / Hapus
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DataPagination :meta="data?.meta" @page-change="(p) => (page = p)" />
    </div>

    <!-- Create / Edit Dialog -->
    <ShipmentFormDialog
      v-model:open="isFormOpen"
      :edit-item="editingShipment"
      :couriers="formOptions?.couriers || []"
      :service-types="formOptions?.service_types || []"
      :submitting="saveMutation.isPending.value"
      @submit="(payload) => saveMutation.mutate(payload)"
    />

    <!-- Assign Courier Dialog -->
    <AssignCourierDialog
      v-model:open="isAssignOpen"
      title="Penugasan Kurir Pengiriman"
      :subtitle="`Pilih kurir yang akan mengantar resi ${assigningShipment?.awb_number || ''}`"
      :current-courier-id="assigningShipment?.courier?.id ?? null"
      :couriers="formOptions?.couriers || []"
      :submitting="assignMutation.isPending.value"
      @confirm="
        (courierId) =>
          assigningShipment &&
          assignMutation.mutate({ id: assigningShipment.id, courierId })
      "
    />

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model:open="isDeleteOpen"
      title="Batalkan & Hapus Shipment?"
      :description="`Resi ${deletingShipment?.awb_number || ''} akan dihapus permanen dari sistem. Tindakan ini tidak dapat dibatalkan.`"
      confirm-label="Ya, Hapus Shipment"
      :destructive="true"
      :loading="deleteMutation.isPending.value"
      @confirm="deletingShipment && deleteMutation.mutate(deletingShipment.id)"
    />
  </div>
</template>