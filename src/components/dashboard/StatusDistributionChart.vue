<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import "@/utils/echarts";
import { Skeleton } from "@/components/ui/skeleton";
import type { StatusDistributionItem } from "@/types/dashboard";

const props = defineProps<{
  distribution?: StatusDistributionItem[];
  loading: boolean;
}>();

const STATUS_COLOR_MAP: Record<string, string> = {
  "AWB Created": "#64748B",
  "Picked Up": "#16A34A",
  Manifested: "#2563EB",
  "Received at Destination": "#F97316",
  Delivered: "#059669",
};

const totalCount = computed(() =>
  (props.distribution ?? []).reduce((sum, item) => sum + item.count, 0)
);

const chartOption = computed(() => {
  const items = props.distribution ?? [];
  return {
    tooltip: {
      trigger: "item",
      backgroundColor: "#0F172A",
      borderColor: "#0F172A",
      textStyle: {
        color: "#F8FAFC",
        fontSize: 12,
      },
      formatter: "{b}: <b>{c}</b> ({d}%)",
    },
    legend: {
      bottom: 0,
      icon: "circle",
      itemWidth: 8,
      itemHeight: 8,
      textStyle: {
        color: "#64748B",
        fontSize: 11,
      },
    },
    series: [
      {
        name: "Distribusi Status",
        type: "pie",
        radius: ["52%", "74%"],
        center: ["50%", "42%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 4,
          borderColor: "#FFFFFF",
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        data: items.map((item) => ({
          name: item.status,
          value: item.count,
          itemStyle: {
            color: STATUS_COLOR_MAP[item.status] || "#94A3B8",
          },
        })),
      },
    ],
  };
});
</script>

<template>
  <div class="rounded-xl border border-[#E2E8F0] bg-white p-6">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h2 class="text-base font-semibold text-[#0F172A]">
          Shipment Status Distribution
        </h2>
        <p class="mt-0.5 text-xs text-[#64748B]">
          Komposisi status seluruh resi aktif & selesai
        </p>
      </div>
      <span class="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0F172A] tabular-nums">
        Total: {{ totalCount }}
      </span>
    </div>

    <div v-if="loading" class="h-72">
      <Skeleton class="h-full w-full rounded-lg" />
    </div>

    <div v-else class="h-72 w-full">
      <VChart :option="chartOption" autoresize class="h-full w-full" />
    </div>
  </div>
</template>