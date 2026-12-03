<script setup lang="ts">
import { ref, watch } from "vue";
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
import { Label } from "@/components/ui/label";
import type { CourierSummary } from "@/types/operational";

const props = defineProps<{
  open: boolean;
  title: string;
  subtitle: string;
  currentCourierId?: number | null;
  couriers: CourierSummary[];
  submitting: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm", courierId: number): void;
}>();

const selectedCourierId = ref<string | number>("");

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      selectedCourierId.value = props.currentCourierId ?? "";
    }
  }
);

function handleAssign() {
  if (!selectedCourierId.value) return;
  emit("confirm", Number(selectedCourierId.value));
}
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-base font-bold text-[#0F172A]">
          {{ title }}
        </DialogTitle>
        <DialogDescription class="text-xs text-[#64748B]">
          {{ subtitle }}
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-2 py-2">
        <Label class="text-xs font-semibold text-[#0F172A]">
          Pilih Kurir Aktif
        </Label>
        <select
          v-model="selectedCourierId"
          class="h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
        >
          <option value="" disabled>-- Pilih Kurir --</option>
          <option v-for="c in couriers" :key="c.id" :value="c.id">
            {{ c.name }} {{ c.courier_code ? `(${c.courier_code})` : "" }}
            {{ c.plate_number ? `- ${c.plate_number}` : "" }}
          </option>
        </select>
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
          type="button"
          size="sm"
          :disabled="!selectedCourierId || submitting"
          class="bg-[#1644E8] text-white hover:bg-[#1236B8]"
          @click="handleAssign"
        >
          <Loader2 v-if="submitting" class="mr-2 h-3.5 w-3.5 animate-spin" />
          Tugaskan Kurir
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>