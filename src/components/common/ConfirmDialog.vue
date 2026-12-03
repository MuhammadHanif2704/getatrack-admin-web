<script setup lang="ts">
import { computed } from "vue";
import { AlertTriangle, Loader2 } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    loading?: boolean;
  }>(),
  {
    description: undefined,
    confirmLabel: "Konfirmasi",
    cancelLabel: "Batal",
    destructive: false,
    loading: false,
  }
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm"): void;
}>();

const dialogOpen = computed({
  get: () => props.open,
  set: (val) => emit("update:open", val),
});

function handleConfirm() {
  emit("confirm");
}

function handleCancel() {
  emit("update:open", false);
}
</script>

<template>
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-md">
      <DialogHeader>
        <div class="flex items-start gap-3">
          <div
            v-if="destructive"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100"
          >
            <AlertTriangle class="h-5 w-5 text-red-600" />
          </div>
          <div>
            <DialogTitle class="text-sm font-semibold text-[#0F172A]">
              {{ title }}
            </DialogTitle>
            <DialogDescription
              v-if="description"
              class="mt-1.5 text-xs leading-relaxed text-[#64748B]"
            >
              {{ description }}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <DialogFooter class="mt-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="text-xs"
          :disabled="loading"
          @click="handleCancel"
        >
          {{ cancelLabel }}
        </Button>
        <Button
          type="button"
          size="sm"
          :class="[
            'text-xs font-semibold text-white',
            destructive
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-[#1644E8] hover:bg-[#1236B8]',
          ]"
          :disabled="loading"
          @click="handleConfirm"
        >
          <Loader2 v-if="loading" class="mr-2 h-3.5 w-3.5 animate-spin" />
          {{ confirmLabel }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
