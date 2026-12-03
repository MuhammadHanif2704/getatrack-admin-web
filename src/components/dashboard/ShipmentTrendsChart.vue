<script setup lang="ts">
import { computed } from "vue";
import VChart from "vue-echarts";
import "@/utils/echarts";
import { Skeleton } from "@/components/ui/skeleton";
import type { ShipmentStatisticItem } from "@/types/dashboard";

const props = defineProps<{
  statistics?: ShipmentStatisticItem[];
  loading: boolean;
}>();

const chartOption = computed(() => {
  const items = props.statistics ?? [];
  return {
    tooltip: {
      trigger: "axis",
      backgroundColor: "#0F172A",
      borderColor: "#0F172A",
      textStyle: {
        color: "#F8FAFC",
        fontSize: 12,
      },
    },
    legend: {
      bottom: 0,
      icon: "circle",
      itemWidth: 8,
      itemHeight: 8,
      textStyle: {
        color: "#64748B",
        fontSize: 12,
      },
    },
    grid: {
      top: 16,
      left: 12,
      right: 16,
      bottom: 36,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: items.map((item) => item.label),
      axisLine: { lineStyle: { color: "#E2E8F0" } },
      axisTick: { show: false },
      axisLabel: { color: "#64748B", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { color: "#F1F5F9" } },
      axisLabel: { color: "#64748B", fontSize: 11 },
    },
    series: [
      {
        name: "Resi Dibuat",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: items.map((item) => item.created),
        itemStyle: { color: "#1644E8" },
        lineStyle: { width: 2.5, color: "#1644E8" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(22, 68, 232, 0.16)" },
              { offset: 1, color: "rgba(22, 68, 232, 0.01)" },
            ],
          },
        },
      },
      {
        name: "Terkirim (Delivered)",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: items.map((item) => item.delivered),
        itemStyle: { color: "#059669" },
        lineStyle: { width: 2.5, color: "#059669" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(5, 150, 105, 0.14)" },
              { offset: 1, color: "rgba(5, 150, 105, 0.01)" },
            ],
          },
        },
      },
    ],
  };
});
</script>

<template>
  <div class="rounded-2xl border border-[#E2E8F0] bg-white p-6">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h2 class="text-base font-semibold text-[#0F172A]">
          Shipment Statistics
        </h2>
        <p class="mt-0.5 text-xs text-[#64748B]">
          Tren pembuatan resi vs penyelesaian pengantaran (14 hari terakhir)
        </p>
      </div>
    </div>

    <div v-if="loading" class="h-72">
      <Skeleton class="h-full w-full rounded-xl" />
    </div>

    <div v-else class="h-72 w-full">
      <VChart :option="chartOption" autoresize class="h-full w-full" />
    </div>
  </div>
</template>