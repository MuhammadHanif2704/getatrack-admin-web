<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  Eye,
  MoreHorizontal,
  Package,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DataPagination from "@/components/common/DataPagination.vue";
import ShipmentFormDialog from "@/components/shipments/ShipmentFormDialog.vue";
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
import type { CreateShipmentPayload, ShipmentItem } from "@/types/operational";
import { formatDateTime } from "@/utils/formatters";

const router = useRouter();
const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const STATUS_TABS = [
  { value: "", label: "Semua Status" },
  { value: "awb_created", label: "AWB Created" },
  { value: "picked_up", label: "Picked Up" },
  { value: "manifested", label: "Manifested" },
  { value: "received_at_destination", label: "Received at Destination" },
  { value: "delivered", label: "Delivered" },
];

const page = ref(1);
const search = ref("");
const status = ref("");
const courierId = ref("");
const dateFrom = ref("");
const dateTo = ref("");

const openActionId = ref<number | null>(null);
const isFormOpen = ref(false);
const editingShipment = ref<ShipmentItem | null>(null);

const isAssignOpen = ref(false);
const assigningShipment = ref<ShipmentItem | null>(null);
const selectedAssignCourierId = ref<string | number>("");

const queryParams = computed(() => ({
  page: page.value,
  per_page: 15,
  search: search.value || undefined,
  status: status.value || undefined,
  courier_id: courierId.value || undefined,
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

const createMutation = useMutation({
  mutationFn: (payload: CreateShipmentPayload) => createShipment(payload),
  onSuccess: () => {
    toastSuccess("Resi baru berhasil diterbitkan");
    isFormOpen.value = false;
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
  },
  onError: (err) => {
    toastError("Gagal membuat resi", extractApiError(err));
  },
});

const updateMutation = useMutation({
  mutationFn: ({ id, payload }: { id: number; payload: CreateShipmentPayload }) =>
    updateShipment(id, payload),
  onSuccess: () => {
    toastSuccess("Data shipment berhasil diperbarui");
    isFormOpen.value = false;
    editingShipment.value = null;
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
  },
  onError: (err) => {
    toastError("Gagal memperbarui shipment", extractApiError(err));
  },
});

const assignMutation = useMutation({
  mutationFn: ({ id, courier_id }: { id: number; courier_id: number }) =>
    assignShipmentCourier(id, courier_id),
  onSuccess: () => {
    toastSuccess("Kurir berhasil ditugaskan");
    isAssignOpen.value = false;
    assigningShipment.value = null;
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
  },
  onError: (err) => {
    toastError("Gagal menugaskan kurir", extractApiError(err));
  },
});

const deleteMutation = useMutation({
  mutationFn: (id: number) => deleteShipment(id),
  onSuccess: () => {
    toastSuccess("Shipment berhasil dibatalkan dan dihapus");
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
  },
  onError: (err) => {
    toastError("Gagal menghapus shipment", extractApiError(err));
  },
});

function openCreateModal() {
  editingShipment.value = null;
  isFormOpen.value = true;
}

function openEditModal(item: ShipmentItem) {
  openActionId.value = null;
  editingShipment.value = item;
  isFormOpen.value = true;
}

function openAssignModal(item: ShipmentItem) {
  openActionId.value = null;
  assigningShipment.value = item;
  selectedAssignCourierId.value = item.courier?.id || "";
  isAssignOpen.value = true;
}

function handleFormSubmit(payload: CreateShipmentPayload) {
  if (editingShipment.value) {
    updateMutation.mutate({ id: editingShipment.value.id, payload });
  } else {
    createMutation.mutate(payload);
  }
}

function handleAssignSubmit() {
  if (!assigningShipment.value || !selectedAssignCourierId.value) return;
  assignMutation.mutate({
    id: assigningShipment.value.id,
    courier_id: Number(selectedAssignCourierId.value),
  });
}

function handleDelete(item: ShipmentItem) {
  openActionId.value = null;
  if (!window.confirm(`Batalkan dan hapus resi ${item.awb_number}?`)) return;
  deleteMutation.mutate(item.id);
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

function statusLabel(item: ShipmentItem) {
  if (item.status_label) return item.status_label;
  const map: Record<string, string> = {
    awb_created: "AWB Created",
    picked_up: "Picked Up",
    manifested: "Manifested",
    received_at_destination: "Received at Destination",
    delivered: "Delivered",
  };
  return map[normalizeStatus(item.status)] || item.status;
}

function serviceLabel(item: ShipmentItem) {
  if (item.service_type_label) return item.service_type_label;
  const map: Record<string, string> = {
    regular: "Regular",
    express: "Express",
    same_day: "Same Day",
  };
  return map[item.service_type] || item.service_type;
}
</script>

<template>
  <div class="space-y-6" @click="openActionId = null">
    <!-- Header -->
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
        class="self-start bg-[#1644E8] text-xs font-semibold text-white hover:bg-[#1236B8] sm:self-auto"
        @click="openCreateModal"
      >
        <Plus class="mr-2 h-4 w-4" />
        Tambah Shipment
      </Button>
    </div>

    <!-- Status Filter Pills -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="tab in STATUS_TABS"
        :key="tab.value"
        type="button"
        :class="[
          'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
          status === tab.value
            ? 'bg-[#1644E8] text-white'
            : 'border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]',
        ]"
        @click="
          status = tab.value;
          page = 1;
        "
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Filter Bar -->
    <div
      class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-12"
    >
      <div class="relative sm:col-span-5">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        />
        <Input
          v-model="search"
          placeholder="Cari No. AWB, isi paket, pengirim, atau penerima..."
          class="h-9 border-[#E2E8F0] pl-9 text-xs"
          @update:model-value="page = 1"
        />
      </div>

      <div class="sm:col-span-3">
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

      <div class="sm:col-span-2">
        <Input
          v-model="dateFrom"
          type="date"
          class="h-9 border-[#E2E8F0] text-xs"
          @update:model-value="page = 1"
        />
      </div>

      <div class="flex items-center gap-2 sm:col-span-2">
        <Input
          v-model="dateTo"
          type="date"
          class="h-9 border-[#E2E8F0] text-xs"
          @update:model-value="page = 1"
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

    <!-- Table -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div v-if="isLoading" class="space-y-3 p-6">
        <Skeleton v-for="idx in 6" :key="idx" class="h-12 w-full rounded-md" />
      </div>

      <div
        v-else-if="!data?.data || data.data.length === 0"
        class="flex flex-col items-center justify-center py-14 text-center"
      >
        <Package class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">
          Tidak Ada Data Shipment
        </p>
        <p class="mt-1 text-xs text-[#64748B]">
          Buat resi pengiriman baru atau ubah kata kunci filter pencarian.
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
              <th class="px-4 py-3.5">Layanan & Paket</th>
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
                  class="font-mono text-xs font-bold text-[#1644E8] hover:text-[#2563EB] hover:underline tabular-nums"
                  @click="router.push(`/shipments/${item.id}`)"
                >
                  {{ item.awb_number }}
                </button>
              </td>

              <td class="px-4 py-3.5">
                <p class="text-xs font-semibold text-[#0F172A]">
                  {{ item.sender_name }}
                </p>
                <p class="text-[11px] text-[#64748B] tabular-nums">
                  {{ item.sender_phone }}
                </p>
              </td>

              <td class="max-w-[230px] px-4 py-3.5">
                <p class="text-xs font-semibold text-[#0F172A]">
                  {{ item.recipient_name }}
                </p>
                <p class="truncate text-[11px] text-[#64748B]">
                  {{ item.destination_address }}
                </p>
              </td>

              <td class="px-4 py-3.5">
                <p class="text-xs font-medium text-[#0F172A]">
                  {{ serviceLabel(item) }} ({{ item.weight_kg }} kg)
                </p>
                <p
                  v-if="item.item_description"
                  class="mt-0.5 text-[11px] font-medium text-[#1644E8]"
                >
                  Isi: {{ item.item_description }}
                </p>
                <p
                  v-else-if="item.shipment_type"
                  class="mt-0.5 text-[11px] text-[#64748B]"
                >
                  {{ item.shipment_type }}
                </p>
              </td>

              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
                <span v-if="item.courier" class="font-medium">
                  {{ item.courier.name }}
                </span>
                <span v-else class="italic text-[#94A3B8]">
                  Belum ditugaskan
                </span>
              </td>

              <td class="whitespace-nowrap px-4 py-3.5">
                <span
                  :class="[
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    statusBadgeClass(item.status),
                  ]"
                >
                  <span class="h-1.5 w-1.5 rounded-full bg-current" />
                  {{ statusLabel(item) }}
                </span>
              </td>

              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#64748B] tabular-nums">
                {{ formatDateTime(item.created_at) }}
              </td>

              <td class="relative whitespace-nowrap px-6 py-3.5 text-right">
                <button
                  type="button"
                  class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[#64748B] hover:border-[#E2E8F0] hover:bg-white hover:text-[#0F172A]"
                  @click.stop="
                    openActionId = openActionId === item.id ? null : item.id
                  "
                >
                  <MoreHorizontal class="h-4 w-4" />
                </button>

                <div
                  v-if="openActionId === item.id"
                  class="absolute right-6 z-20 mt-1 w-48 rounded-lg border border-[#E2E8F0] bg-white py-1 text-left shadow-lg"
                  @click.stop
                >
                  <button
                    type="button"
                    class="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-[#0F172A] hover:bg-slate-50"
                    @click="router.push(`/shipments/${item.id}`)"
                  >
                    <Eye class="h-3.5 w-3.5 text-[#64748B]" />
                    Detail & Audit POD
                  </button>

                  <button
                    v-if="normalizeStatus(item.status) !== 'delivered'"
                    type="button"
                    class="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-[#0F172A] hover:bg-slate-50"
                    @click="openAssignModal(item)"
                  >
                    <UserCheck class="h-3.5 w-3.5 text-[#64748B]" />
                    Assign Kurir
                  </button>

                  <button
                    v-if="normalizeStatus(item.status) !== 'delivered'"
                    type="button"
                    class="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-[#0F172A] hover:bg-slate-50"
                    @click="openEditModal(item)"
                  >
                    <Pencil class="h-3.5 w-3.5 text-[#64748B]" />
                    Edit Shipment
                  </button>

                  <button
                    v-if="normalizeStatus(item.status) === 'awb_created'"
                    type="button"
                    class="flex w-full items-center gap-2 border-t border-[#E2E8F0] px-3.5 py-2 text-xs text-red-600 hover:bg-red-50"
                    @click="handleDelete(item)"
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                    Batalkan / Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DataPagination :meta="data?.meta" @page-change="(p) => (page = p)" />
    </div>

    <!-- Form Create / Edit Shipment -->
    <ShipmentFormDialog
      v-model:open="isFormOpen"
      :initial-data="editingShipment"
      :submitting="createMutation.isPending.value || updateMutation.isPending.value"
      @submit="handleFormSubmit"
    />

    <!-- Dialog Assign Kurir -->
    <Dialog v-model:open="isAssignOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-base font-bold text-[#0F172A]">
            Assign Kurir Pengiriman
          </DialogTitle>
          <DialogDescription class="text-xs text-[#64748B]">
            Pilih kurir aktif untuk menangani resi
            <span class="font-mono font-bold text-[#1644E8]">
              {{ assigningShipment?.awb_number }}
            </span>.
          </DialogDescription>
        </DialogHeader>

        <form class="space-y-4 pt-2" @submit.prevent="handleAssignSubmit">
          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
              Kurir Bertugas *
            </label>
            <select
              v-model="selectedAssignCourierId"
              required
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            >
              <option value="" disabled>-- Pilih Kurir Aktif --</option>
              <option
                v-for="c in formOptions?.couriers || []"
                :key="c.id"
                :value="c.id"
              >
                {{ c.name }} {{ c.courier_code ? `(${c.courier_code})` : "" }}
              </option>
            </select>
          </div>

          <DialogFooter class="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="border-[#E2E8F0] text-xs"
              @click="isAssignOpen = false"
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="sm"
              :disabled="assignMutation.isPending.value"
              class="bg-[#1644E8] text-xs font-semibold text-white hover:bg-[#1236B8]"
            >
              {{ assignMutation.isPending.value ? "Menyimpan..." : "Simpan Penugasan" }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>