<script setup lang="ts">
import { computed } from "vue";
import { SHIPMENT_STATUS_CONFIG } from "@/constants/status";
import type { ShipmentStatus } from "@/types/shipment";

const props = defineProps<{
  status: ShipmentStatus | string;
}>();

const config = computed(
  () =>
    SHIPMENT_STATUS_CONFIG[props.status as ShipmentStatus] || {
      label: props.status,
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      dotClass: "bg-slate-500",
    }
);
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium',
      config.badgeClass,
    ]"
  >
    <span :class="['h-1.5 w-1.5 rounded-full', config.dotClass]" />
    {{ config.label }}
  </span>
</template>