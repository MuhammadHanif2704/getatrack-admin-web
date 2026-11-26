<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import StatusBadge from "@/components/common/StatusBadge.vue";
import AssignCourierDialog from "@/components/shipments/AssignCourierDialog.vue";
import {
  addManifestShipments,
  assignManifestCourier,
  fetchEligibleManifestShipments,
  fetchManifestDetail,
  removeManifestShipment,
} from "@/services/manifests/manifestService";
import { fetchShipmentFormOptions } from "@/services/shipments/shipmentService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import { formatDateTime, formatShortDate } from "@/utils/formatters";

const route = useRoute();
const router = useRouter();
const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const manifestId = computed(() => Number(route.params.id));

const { data: manifest, isLoading } = useQuery({
  queryKey: ["admin-manifest-detail", manifestId],
  queryFn: () => fetchManifestDetail(manifestId.value),
});

const { data: formOptions } = useQuery({
  queryKey: ["admin-shipment-form-options"],
  queryFn: fetchShipmentFormOptions,
});

const isAddDialogOpen = ref(false);
const selectedNewShipments = ref<number[]>([]);
const isAssignCourierOpen = ref(false);

const { data: eligibleShipments, isLoading: loadingEligible } = useQuery({
  queryKey: [
    "eligible-manifest-shipments-detail",
    () => manifest.value?.courier_id,
  ],
  queryFn: () =>
    fetchEligibleManifestShipments(Number(manifest.value?.courier_id || 0)),
  enabled: () =>
    isAddDialogOpen.value && Number(manifest.value?.courier_id || 0) > 0,
});

const addShipmentsMutation = useMutation({
  mutationFn: () =>
    addManifestShipments(manifestId.value, selectedNewShipments.value),
  onSuccess: () => {
    toastSuccess("Shipment berhasil ditambahkan ke manifest");
    isAddDialogOpen.value = false;
    selectedNewShipments.value = [];
    queryClient.invalidateQueries({ queryKey: ["admin-manifest-detail"] });
    queryClient.invalidateQueries({ queryKey: ["admin-manifests"] });
  },
  onError: (err) => {
    toastError("Gagal menambah shipment", extractApiError(err));
  },
});

const removeShipmentMutation = useMutation({
  mutationFn: (shipmentId: number) =>
    removeManifestShipment(manifestId.value, shipmentId),
  onSuccess: () => {
    toastSuccess("Shipment dikeluarkan dari manifest");
    queryClient.invalidateQueries({ queryKey: ["admin-manifest-detail"] });
    queryClient.invalidateQueries({ queryKey: ["admin-manifests"] });
  },
  onError: (err) => {
    toastError("Tidak dapat melepas shipment", extractApiError(err));
  },
});

const assignCourierMutation = useMutation({
  mutationFn: (courierId: number) =>
    assignManifestCourier(manifestId.value, courierId),
  onSuccess: () => {
    toastSuccess("Kurir manifest berhasil diperbarui");
    isAssignCourierOpen.value = false;
    queryClient.invalidateQueries({ queryKey: ["admin-manifest-detail"] });
    queryClient.invalidateQueries({ queryKey: ["admin-manifests"] });
  },
  onError: (err) => {
    toastError("Gagal mengganti kurir manifest", extractApiError(err));
  },
});

function toggleAddSelection(id: number) {
  if (selectedNewShipments.value.includes(id)) {
    selectedNewShipments.value = selectedNewShipments.value.filter(
      (item) => item !== id
    );
  } else {
    selectedNewShipments.value.push(id);
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          class="border-[#E2E8F0] bg-white text-xs"
          @click="router.push('/manifests')"
        >
          <ArrowLeft class="mr-1.5 h-3.5 w-3.5" />
          Kembali
        </Button>

        <div v-if="manifest">
          <h1 class="font-mono text-xl font-bold text-[#0F172A] tabular-nums">
            {{ manifest.manifest_number }}
          </h1>
          <p class="text-xs text-[#64748B]">
            {{ manifest.origin_hub }} &rarr; {{ manifest.destination_hub }}
            &bull; {{ formatShortDate(manifest.manifest_date) }}
          </p>
        </div>
      </div>

      <div v-if="manifest && manifest.status === 'open'" class="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          class="border-[#E2E8F0] bg-white text-xs"
          @click="isAssignCourierOpen = true"
        >
          <UserCheck class="mr-1.5 h-3.5 w-3.5" />
          Ganti Kurir
        </Button>
        <Button
          size="sm"
          class="bg-[#173B63] text-xs text-white hover:bg-[#102A43]"
          @click="
            selectedNewShipments = [];
            isAddDialogOpen = true;
          "
        >
          <Plus class="mr-1.5 h-3.5 w-3.5" />
          Tambah Shipment
        </Button>
      </div>
    </div>

    <div v-if="isLoading" class="space-y-4">
      <Skeleton class="h-32 w-full rounded-xl" />
      <Skeleton class="h-64 w-full rounded-xl" />
    </div>

    <template v-else-if="manifest">
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Kurir Bertugas</p>
          <p class="mt-1 text-sm font-bold text-[#0F172A]">
            {{ manifest.courier?.name || "-" }}
          </p>
          <p class="text-[11px] text-[#64748B]">
            {{ manifest.courier?.courier_code || "" }}
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Status Manifest</p>
          <p class="mt-1 text-sm font-bold uppercase text-[#173B63]">
            {{ manifest.status.replace("_", " ") }}
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Total Muatan</p>
          <p class="mt-1 text-xl font-bold text-[#0F172A] tabular-nums">
            {{ manifest.total_shipments }} Paket
          </p>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p class="text-xs text-[#64748B]">Terverifikasi Scan</p>
          <p class="mt-1 text-xl font-bold text-emerald-600 tabular-nums">
            {{ manifest.scanned_shipments }} / {{ manifest.total_shipments }}
          </p>
        </div>
      </div>

      <!-- Shipment List Inside Manifest -->
      <div class="rounded-xl border border-[#E2E8F0] bg-white">
        <div class="border-b border-[#E2E8F0] px-6 py-4">
          <h2 class="text-base font-semibold text-[#0F172A]">
            Daftar Shipment dalam Manifest
          </h2>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr
                class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]"
              >
                <th class="px-6 py-3">No. AWB</th>
                <th class="px-4 py-3">Penerima</th>
                <th class="px-4 py-3">Status Paket</th>
                <th class="px-4 py-3">Verifikasi Scan Kurir</th>
                <th
                  v-if="manifest.status === 'open'"
                  class="px-6 py-3 text-right"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E2E8F0]">
              <tr
                v-for="detail in manifest.details || []"
                :key="detail.id"
                class="hover:bg-slate-50/80"
              >
                <td class="whitespace-nowrap px-6 py-3.5">
                  <button
                    v-if="detail.shipment"
                    type="button"
                    class="font-mono text-xs font-bold text-[#173B63] hover:underline"
                    @click="router.push(`/shipments/${detail.shipment.id}`)"
                  >
                    {{ detail.shipment.awb_number }}
                  </button>
                </td>
                <td class="px-4 py-3.5">
                  <p class="text-xs font-semibold text-[#0F172A]">
                    {{ detail.shipment?.recipient_name || "-" }}
                  </p>
                  <p class="line-clamp-1 max-w-xs text-[11px] text-[#64748B]">
                    {{ detail.shipment?.destination_address || "-" }}
                  </p>
                </td>
                <td class="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge
                    v-if="detail.shipment"
                    :status="detail.shipment.status"
                  />
                </td>
                <td class="whitespace-nowrap px-4 py-3.5 text-xs">
                  <span
                    v-if="detail.scanned_at"
                    class="inline-flex items-center gap-1.5 font-medium text-emerald-700"
                  >
                    <CheckCircle2 class="h-3.5 w-3.5" />
                    Scanned ({{ formatDateTime(detail.scanned_at) }})
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1.5 text-[#64748B]"
                  >
                    <Clock class="h-3.5 w-3.5" />
                    Belum di-scan
                  </span>
                </td>
                <td
                  v-if="manifest.status === 'open'"
                  class="whitespace-nowrap px-6 py-3.5 text-right"
                >
                  <Button
                    v-if="!detail.scanned_at"
                    variant="ghost"
                    size="sm"
                    class="h-8 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                    @click="removeShipmentMutation.mutate(detail.shipment_id)"
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- Add Shipments Modal -->
    <Dialog v-model:open="isAddDialogOpen">
      <DialogContent class="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle class="text-base font-bold text-[#0F172A]">
            Tambah Shipment ke Manifest
          </DialogTitle>
          <DialogDescription class="text-xs text-[#64748B]">
            Menampilkan resi aktif milik kurir
            {{ manifest?.courier?.name || "" }} yang belum masuk manifest lain.
          </DialogDescription>
        </DialogHeader>

        <div v-if="loadingEligible" class="py-6 text-center text-xs text-[#64748B]">
          Memuat resi...
        </div>

        <div
          v-else-if="!eligibleShipments || eligibleShipments.length === 0"
          class="rounded-lg border border-dashed border-[#E2E8F0] p-6 text-center text-xs text-[#64748B]"
        >
          Tidak ada resi tambahan yang memenuhi syarat untuk kurir ini.
        </div>

        <div
          v-else
          class="max-h-60 divide-y divide-[#E2E8F0] overflow-y-auto rounded-lg border border-[#E2E8F0]"
        >
          <label
            v-for="shp in eligibleShipments"
            :key="shp.id"
            class="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50"
          >
            <input
              type="checkbox"
              :checked="selectedNewShipments.includes(shp.id)"
              class="h-4 w-4 rounded border-[#E2E8F0]"
              @change="toggleAddSelection(shp.id)"
            />
            <div>
              <p class="font-mono text-xs font-bold text-[#173B63]">
                {{ shp.awb_number }}
              </p>
              <p class="text-[11px] text-[#64748B]">
                {{ shp.recipient_name }} &mdash; {{ shp.destination_address }}
              </p>
            </div>
          </label>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            class="border-[#E2E8F0]"
            @click="isAddDialogOpen = false"
          >
            Batal
          </Button>
          <Button
            size="sm"
            :disabled="
              selectedNewShipments.length === 0 ||
              addShipmentsMutation.isPending.value
            "
            class="bg-[#173B63] text-white hover:bg-[#102A43]"
            @click="addShipmentsMutation.mutate()"
          >
            Tambahkan ({{ selectedNewShipments.length }})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Assign Courier Dialog -->
    <AssignCourierDialog
      v-model:open="isAssignCourierOpen"
      title="Ganti Kurir Manifest"
      subtitle="Seluruh shipment di dalam manifest yang belum di-scan akan ikut dialihkan ke kurir baru."
      :current-courier-id="manifest?.courier_id ?? null"
      :couriers="formOptions?.couriers || []"
      :submitting="assignCourierMutation.isPending.value"
      @confirm="(cId) => assignCourierMutation.mutate(cId)"
    />
  </div>
</template>