<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { Loader2 } from "lucide-vue-next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchEligibleManifestShipments } from "@/services/manifests/manifestService";
import type { CourierSummary, CreateManifestPayload } from "@/types/operational";

const props = defineProps<{
  open: boolean;
  couriers: CourierSummary[];
  submitting: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", payload: CreateManifestPayload): void;
}>();

const formError = ref<string | null>(null);
const selectedShipmentIds = ref<number[]>([]);

const form = reactive({
  manifest_number: "",
  courier_id: "" as string | number,
  origin_hub: "Hub Pusat GeTaTrack",
  destination_hub: "",
  manifest_date: new Date().toISOString().slice(0, 10),
  notes: "",
});

const { data: eligibleShipments, isLoading: isLoadingShipments } = useQuery({
  queryKey: ["eligible-manifest-shipments", () => form.courier_id],
  queryFn: () => fetchEligibleManifestShipments(Number(form.courier_id)),
  enabled: () => props.open && Number(form.courier_id) > 0,
});

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    formError.value = null;
    selectedShipmentIds.value = [];
    form.manifest_number = "";
    form.courier_id = "";
    form.origin_hub = "Hub Pusat GeTaTrack";
    form.destination_hub = "";
    form.manifest_date = new Date().toISOString().slice(0, 10);
    form.notes = "";
  }
);

watch(
  () => form.courier_id,
  () => {
    selectedShipmentIds.value = [];
  }
);

function toggleShipmentSelection(id: number) {
  if (selectedShipmentIds.value.includes(id)) {
    selectedShipmentIds.value = selectedShipmentIds.value.filter(
      (item) => item !== id
    );
  } else {
    selectedShipmentIds.value.push(id);
  }
}

function handleSubmit() {
  formError.value = null;

  if (
    !form.courier_id ||
    !form.origin_hub.trim() ||
    !form.destination_hub.trim() ||
    !form.manifest_date
  ) {
    formError.value = "Harap lengkapi kurir, hub asal, hub tujuan, dan tanggal manifest.";
    return;
  }

  if (selectedShipmentIds.value.length === 0) {
    formError.value = "Pilih minimal 1 shipment yang akan dimasukkan ke dalam manifest.";
    return;
  }

  emit("submit", {
    manifest_number: form.manifest_number.trim() || undefined,
    courier_id: Number(form.courier_id),
    origin_hub: form.origin_hub.trim(),
    destination_hub: form.destination_hub.trim(),
    manifest_date: form.manifest_date,
    notes: form.notes.trim() || undefined,
    shipment_ids: selectedShipmentIds.value,
  });
}
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold text-[#0F172A]">
          Buat Manifest Pengiriman Baru
        </DialogTitle>
        <DialogDescription class="text-xs text-[#64748B]">
          Kelompokkan beberapa paket milik satu kurir ke dalam satu surat jalan
          untuk verifikasi pemindaian barcode.
        </DialogDescription>
      </DialogHeader>

      <div
        v-if="formError"
        class="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
      >
        {{ formError }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Kurir Bertugas *</Label>
            <select
              v-model="form.courier_id"
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="" disabled>-- Pilih Kurir --</option>
              <option v-for="c in couriers" :key="c.id" :value="c.id">
                {{ c.name }} {{ c.courier_code ? `(${c.courier_code})` : "" }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Tanggal Manifest *</Label>
            <Input
              v-model="form.manifest_date"
              type="date"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Hub Asal *</Label>
            <Input
              v-model="form.origin_hub"
              placeholder="Hub Pusat Jakarta"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Hub / Area Tujuan *</Label>
            <Input
              v-model="form.destination_hub"
              placeholder="Hub Bekasi Selatan"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <Label class="text-xs font-semibold">Catatan Operasional (Opsional)</Label>
          <Input
            v-model="form.notes"
            placeholder="Catatan rute atau instruksi khusus untuk kurir"
            class="h-9 border-[#E2E8F0] text-xs"
          />
        </div>

        <!-- Eligible Shipments Selection -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <Label class="text-xs font-semibold">
              Pilih Daftar Shipment ({{ selectedShipmentIds.length }} dipilih) *
            </Label>
          </div>

          <div
            v-if="!form.courier_id"
            class="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-4 text-center text-xs text-[#64748B]"
          >
            Pilih kurir terlebih dahulu untuk memuat daftar resi yang siap
            dimasukkan ke manifest.
          </div>

          <div
            v-else-if="isLoadingShipments"
            class="rounded-lg border border-[#E2E8F0] p-4 text-center text-xs text-[#64748B]"
          >
            Memuat daftar shipment kurir...
          </div>

          <div
            v-else-if="!eligibleShipments || eligibleShipments.length === 0"
            class="rounded-lg border border-dashed border-amber-200 bg-amber-50/50 p-4 text-center text-xs text-amber-700"
          >
            Kurir ini belum memiliki resi aktif yang belum masuk manifest.
            Tugaskan resi terlebih dahulu di menu Shipments.
          </div>

          <div
            v-else
            class="max-h-52 divide-y divide-[#E2E8F0] overflow-y-auto rounded-lg border border-[#E2E8F0]"
          >
            <label
              v-for="shp in eligibleShipments"
              :key="shp.id"
              class="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50"
            >
              <div class="flex items-center gap-3">
                <input
                  type="checkbox"
                  :checked="selectedShipmentIds.includes(shp.id)"
                  class="h-4 w-4 rounded border-[#E2E8F0] text-[#173B63]"
                  @change="toggleShipmentSelection(shp.id)"
                />
                <div>
                  <p class="font-mono text-xs font-bold text-[#173B63]">
                    {{ shp.awb_number }}
                  </p>
                  <p class="text-[11px] text-[#64748B]">
                    {{ shp.recipient_name }} &mdash; {{ shp.destination_address }}
                  </p>
                </div>
              </div>
              <span class="text-[11px] font-medium text-[#64748B] tabular-nums">
                {{ shp.weight_kg }} kg
              </span>
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="submitting"
            class="border-[#E2E8F0]"
            @click="emit('update:open', false)"
          >
            Batal
          </Button>
          <Button
            type="submit"
            size="sm"
            :disabled="submitting"
            class="bg-[#173B63] text-white hover:bg-[#102A43]"
          >
            <Loader2 v-if="submitting" class="mr-2 h-3.5 w-3.5 animate-spin" />
            Terbitkan Manifest
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>