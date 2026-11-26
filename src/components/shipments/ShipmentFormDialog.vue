<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import { useQuery } from "@tanstack/vue-query";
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
import { fetchShipmentFormOptions } from "@/services/shipments/shipmentService";
import type { CreateShipmentPayload, ShipmentItem } from "@/types/operational";

const props = defineProps<{
  open: boolean;
  submitting?: boolean;
  initialData?: ShipmentItem | null;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", payload: CreateShipmentPayload): void;
}>();

const { data: options } = useQuery({
  queryKey: ["admin-shipment-form-options"],
  queryFn: fetchShipmentFormOptions,
});

const couriers = computed(() => options.value?.couriers || []);
const serviceTypes = computed(
  () =>
    options.value?.service_types || [
      { value: "regular", label: "Regular" },
      { value: "express", label: "Express" },
      { value: "same_day", label: "Same Day" },
    ],
);
const shipmentTypes = computed(() => options.value?.shipment_types || []);

const form = reactive({
  awb_number: "",
  courier_id: "" as string | number,
  sender_name: "",
  sender_phone: "",
  origin_address: "",
  recipient_name: "",
  recipient_phone: "",
  destination_address: "",
  item_description: "",
  shipment_type: "Paket Reguler",
  service_type: "regular",
  weight_kg: 1,
});

function resetForm() {
  if (props.initialData) {
    form.awb_number = props.initialData.awb_number || "";
    form.courier_id = props.initialData.courier?.id || "";
    form.sender_name = props.initialData.sender_name || "";
    form.sender_phone = props.initialData.sender_phone || "";
    form.origin_address = props.initialData.origin_address || "";
    form.recipient_name = props.initialData.recipient_name || "";
    form.recipient_phone = props.initialData.recipient_phone || "";
    form.destination_address = props.initialData.destination_address || "";
    form.item_description = props.initialData.item_description || "";
    form.shipment_type = props.initialData.shipment_type || "Paket Reguler";
    form.service_type = props.initialData.service_type || "regular";
    form.weight_kg = Number(props.initialData.weight_kg) || 1;
    return;
  }

  form.awb_number = "";
  form.courier_id = "";
  form.sender_name = "";
  form.sender_phone = "";
  form.origin_address = "";
  form.recipient_name = "";
  form.recipient_phone = "";
  form.destination_address = "";
  form.item_description = "";
  form.shipment_type = shipmentTypes.value[0]?.name || "Paket Reguler";
  form.service_type = "regular";
  form.weight_kg = 1;
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) resetForm();
  },
);

function handleSubmit() {
  emit("submit", {
    awb_number: form.awb_number.trim() || undefined,
    courier_id: form.courier_id ? Number(form.courier_id) : null,
    sender_name: form.sender_name.trim(),
    sender_phone: form.sender_phone.trim(),
    origin_address: form.origin_address.trim(),
    recipient_name: form.recipient_name.trim(),
    recipient_phone: form.recipient_phone.trim(),
    destination_address: form.destination_address.trim(),
    item_description: form.item_description.trim() || undefined,
    shipment_type: form.shipment_type || "Paket Reguler",
    service_type: form.service_type,
    weight_kg: Number(form.weight_kg) || 1,
  });
}
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold text-[#0F172A]">
          {{
            initialData
              ? `Edit Resi (${initialData.awb_number})`
              : "Buat Resi Pengiriman Baru (AWB)"
          }}
        </DialogTitle>
        <DialogDescription class="text-xs text-[#64748B]">
          Nomor resi akan dibuat otomatis jika kolom No. AWB dikosongkan.
        </DialogDescription>
      </DialogHeader>

      <form class="space-y-4 pt-1" @submit.prevent="handleSubmit">
        <!-- Baris 1: AWB & Kurir -->
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              No. Resi / AWB (Opsional)
            </label>
            <Input
              v-model="form.awb_number"
              :disabled="Boolean(initialData)"
              placeholder="OTOMATIS (GTX-YYYYMMDD-XXXXX)"
              class="h-9 border-[#E2E8F0] font-mono text-xs uppercase"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Penugasan Kurir
            </label>
            <select
              v-model="form.courier_id"
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            >
              <option value="">-- Belum Ditugaskan --</option>
              <option v-for="c in couriers" :key="c.id" :value="c.id">
                {{ c.name }} {{ c.courier_code ? `(${c.courier_code})` : "" }}
              </option>
            </select>
          </div>
        </div>

        <!-- Blok Pengirim -->
        <div class="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
          <span class="block text-xs font-bold uppercase tracking-wider text-[#173B63]">
            Data Pengirim (Origin)
          </span>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
                Nama Pengirim *
              </label>
              <Input
                v-model="form.sender_name"
                required
                placeholder="Nama pengirim / toko"
                class="h-9 border-[#E2E8F0] bg-white text-xs"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
                Telepon Pengirim *
              </label>
              <Input
                v-model="form.sender_phone"
                required
                placeholder="0812xxxxxxxx"
                class="h-9 border-[#E2E8F0] bg-white text-xs"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Alamat Asal (Origin) *
            </label>
            <textarea
              v-model="form.origin_address"
              required
              rows="2"
              placeholder="Alamat lengkap penjemputan paket"
              class="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#173B63] focus:outline-none"
            />
          </div>
        </div>

        <!-- Blok Penerima -->
        <div class="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
          <span class="block text-xs font-bold uppercase tracking-wider text-[#173B63]">
            Data Penerima (Destination)
          </span>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
                Nama Penerima *
              </label>
              <Input
                v-model="form.recipient_name"
                required
                placeholder="Nama lengkap penerima"
                class="h-9 border-[#E2E8F0] bg-white text-xs"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
                Telepon Penerima *
              </label>
              <Input
                v-model="form.recipient_phone"
                required
                placeholder="0813xxxxxxxx"
                class="h-9 border-[#E2E8F0] bg-white text-xs"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Alamat Tujuan (Destination) *
            </label>
            <textarea
              v-model="form.destination_address"
              required
              rows="2"
              placeholder="Alamat lengkap tujuan pengantaran"
              class="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#173B63] focus:outline-none"
            />
          </div>
        </div>

        <!-- Detail Paket & Layanan -->
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Nama / Isi Paket
            </label>
            <Input
              v-model="form.item_description"
              placeholder="Contoh: Kandang kucing, Pakaian, Dokumen..."
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Jenis Pengiriman (Kategori Barang)
            </label>
            <select
              v-model="form.shipment_type"
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            >
              <template v-if="shipmentTypes.length > 0">
                <option
                  v-for="st in shipmentTypes"
                  :key="st.id"
                  :value="st.name"
                >
                  {{ st.name }}
                </option>
              </template>
              <template v-else>
                <option value="Paket Reguler">Paket Reguler</option>
                <option value="Dokumen">Dokumen</option>
                <option value="Elektronik">Elektronik</option>
                <option value="Fragile / Pecah Belah">Fragile / Pecah Belah</option>
              </template>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Jenis Layanan *
            </label>
            <select
              v-model="form.service_type"
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            >
              <option
                v-for="srv in serviceTypes"
                :key="srv.value"
                :value="srv.value"
              >
                {{ srv.label }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">
              Berat Paket (kg) *
            </label>
            <Input
              v-model.number="form.weight_kg"
              type="number"
              step="0.1"
              min="0.1"
              required
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>
        </div>

        <DialogFooter class="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="border-[#E2E8F0] text-xs"
            @click="emit('update:open', false)"
          >
            Batal
          </Button>
          <Button
            type="submit"
            size="sm"
            :disabled="submitting"
            class="bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43]"
          >
            {{
              submitting
                ? "Menyimpan..."
                : initialData
                  ? "Simpan Perubahan"
                  : "Terbitkan Resi"
            }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>