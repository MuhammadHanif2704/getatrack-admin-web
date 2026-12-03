<script setup lang="ts">
import { reactive, ref, watch } from "vue";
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
import type { CourierFormPayload, CourierItem } from "@/types/operational";

const props = defineProps<{
  open: boolean;
  editItem?: CourierItem | null;
  submitting: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", payload: CourierFormPayload): void;
}>();

const formError = ref<string | null>(null);

const form = reactive({
  name: "",
  email: "",
  password: "",
  courier_code: "",
  phone: "",
  vehicle_type: "Motor",
  plate_number: "",
  is_active: true,
});

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    formError.value = null;

    if (props.editItem) {
      form.name = props.editItem.name;
      form.email = props.editItem.email;
      form.password = "";
      form.courier_code = props.editItem.courier_code ?? "";
      form.phone = props.editItem.phone ?? "";
      form.vehicle_type = props.editItem.vehicle_type ?? "Motor";
      form.plate_number = props.editItem.plate_number ?? "";
      form.is_active = props.editItem.is_active;
    } else {
      form.name = "";
      form.email = "";
      form.password = "";
      form.courier_code = "";
      form.phone = "";
      form.vehicle_type = "Motor";
      form.plate_number = "";
      form.is_active = true;
    }
  }
);

function handleSubmit() {
  formError.value = null;

  if (!form.name.trim() || !form.email.trim()) {
    formError.value = "Nama lengkap dan email kurir wajib diisi.";
    return;
  }

  if (!props.editItem && form.password.length < 6) {
    formError.value = "Kata sandi akun kurir baru minimal 6 karakter.";
    return;
  }

  emit("submit", {
    name: form.name.trim(),
    email: form.email.trim(),
    password: form.password.trim() || undefined,
    courier_code: form.courier_code.trim() || undefined,
    phone: form.phone.trim() || undefined,
    vehicle_type: form.vehicle_type.trim() || undefined,
    plate_number: form.plate_number.trim() || undefined,
    is_active: form.is_active,
  });
}
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold text-[#0F172A]">
          {{ editItem ? `Edit Kurir: ${editItem.name}` : "Tambah Akun Kurir Baru" }}
        </DialogTitle>
        <DialogDescription class="text-xs text-[#64748B]">
          Akun ini digunakan oleh kurir untuk masuk ke aplikasi seluler
          GeTaTrack.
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
            <Label class="text-xs font-semibold">Nama Lengkap *</Label>
            <Input
              v-model="form.name"
              placeholder="Budi Santoso"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Kode Kurir (Opsional)</Label>
            <Input
              v-model="form.courier_code"
              placeholder="Otomatis (KUR-XXXX)"
              class="h-9 border-[#E2E8F0] font-mono text-xs uppercase"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Email Login *</Label>
            <Input
              v-model="form.email"
              type="email"
              placeholder="kurir@getatrack.id"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">
              {{ editItem ? "Kata Sandi Baru (Opsional)" : "Kata Sandi *" }}
            </Label>
            <Input
              v-model="form.password"
              type="password"
              :placeholder="editItem ? 'Kosongkan jika tetap' : 'Minimal 6 karakter'"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Nomor Telepon</Label>
            <Input
              v-model="form.phone"
              placeholder="0812xxxxxxxx"
              class="h-9 border-[#E2E8F0] text-xs"
            />
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Jenis Armada</Label>
            <select
              v-model="form.vehicle_type"
              class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
            >
              <option value="Motor">Motor</option>
              <option value="Mobil Van">Mobil Van</option>
              <option value="Mobil Box">Mobil Box</option>
              <option value="Truk Engkel">Truk Engkel</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <Label class="text-xs font-semibold">Nomor Polisi / Plat</Label>
            <Input
              v-model="form.plate_number"
              placeholder="B 1234 XYZ"
              class="h-9 border-[#E2E8F0] font-mono text-xs uppercase"
            />
          </div>

          <div class="flex items-center gap-2.5 pt-6">
            <input
              id="courier-active"
              v-model="form.is_active"
              type="checkbox"
              class="h-4 w-4 rounded border-[#E2E8F0]"
            />
            <Label for="courier-active" class="cursor-pointer text-xs font-medium">
              Akun Aktif (Dapat Login Mobile)
            </Label>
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
            class="bg-[#1644E8] text-white hover:bg-[#1236B8]"
          >
            <Loader2 v-if="submitting" class="mr-2 h-3.5 w-3.5 animate-spin" />
            {{ editItem ? "Simpan Perubahan" : "Simpan Kurir" }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>