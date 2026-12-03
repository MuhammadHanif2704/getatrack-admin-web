<script setup lang="ts">
import { computed } from "vue";
import {
  Package,
  FilePlus2,
  PackageCheck,
  ClipboardList,
  Warehouse,
  CheckCircle2,
  Truck,
  AlertTriangle,
} from "lucide-vue-next";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardKpis } from "@/types/dashboard";

const props = defineProps<{
  kpis?: DashboardKpis;
  loading: boolean;
}>();

const cards = computed(() => {
  const data = props.kpis;
  return [
    {
      label: "Total Shipment",
      value: data?.total_shipments ?? 0,
      subtitle: "Seluruh resi terdaftar",
      icon: Package,
      iconBg: "bg-[#1644E8]/10 text-[#1644E8]",
      highlight: false,
    },
    {
      label: "AWB Created",
      value: data?.awb_created ?? 0,
      subtitle: "Menunggu penjemputan",
      icon: FilePlus2,
      iconBg: "bg-slate-100 text-slate-700",
      highlight: false,
    },
    {
      label: "Picked Up",
      value: data?.picked_up ?? 0,
      subtitle: "Sudah diambil kurir",
      icon: PackageCheck,
      iconBg: "bg-green-50 text-green-700",
      highlight: false,
    },
    {
      label: "Manifested",
      value: data?.manifested ?? 0,
      subtitle: "Dalam daftar muatan",
      icon: ClipboardList,
      iconBg: "bg-blue-50 text-blue-700",
      highlight: false,
    },
    {
      label: "Received at Destination",
      value: data?.received_at_destination ?? 0,
      subtitle: "Tiba di hub tujuan",
      icon: Warehouse,
      iconBg: "bg-orange-50 text-orange-700",
      highlight: false,
    },
    {
      label: "Delivered",
      value: data?.delivered ?? 0,
      subtitle: "Selesai dengan POD",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-700",
      highlight: false,
    },
    {
      label: "Total Courier",
      value: data?.total_couriers ?? 0,
      subtitle: `${data?.active_couriers ?? 0} kurir aktif`,
      icon: Truck,
      iconBg: "bg-[#2563EB]/10 text-[#2563EB]",
      highlight: false,
    },
    {
      label: "Unassigned Shipments",
      value: data?.unassigned_shipments ?? 0,
      subtitle: "Belum memiliki kurir",
      icon: AlertTriangle,
      iconBg:
        (data?.unassigned_shipments ?? 0) > 0
          ? "bg-amber-50 text-amber-700"
          : "bg-slate-100 text-slate-600",
      highlight: (data?.unassigned_shipments ?? 0) > 0,
    },
  ];
});
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <template v-if="loading">
      <div
        v-for="idx in 8"
        :key="idx"
        class="rounded-xl border border-[#E2E8F0] bg-white p-5"
      >
        <div class="flex items-center justify-between">
          <Skeleton class="h-4 w-28" />
          <Skeleton class="h-9 w-9 rounded-lg" />
        </div>
        <Skeleton class="mt-4 h-8 w-16" />
        <Skeleton class="mt-2 h-3 w-32" />
      </div>
    </template>

    <template v-else>
      <div
        v-for="card in cards"
        :key="card.label"
        :class="[
          'rounded-xl border bg-white p-5 transition-colors',
          card.highlight ? 'border-amber-300 bg-amber-50/30' : 'border-[#E2E8F0]',
        ]"
      >
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-semibold text-[#64748B]">
            {{ card.label }}
          </p>
          <div
            :class="[
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
              card.iconBg,
            ]"
          >
            <component :is="card.icon" class="h-4 w-4" />
          </div>
        </div>

        <p class="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
          {{ card.value.toLocaleString("id-ID") }}
        </p>

        <p class="mt-1 text-xs text-[#64748B]">
          {{ card.subtitle }}
        </p>
      </div>
    </template>
  </div>
</template>