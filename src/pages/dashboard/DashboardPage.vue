<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import { AlertCircle, RefreshCw } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import KpiCardGrid from "@/components/dashboard/KpiCardGrid.vue";
import ShipmentTrendsChart from "@/components/dashboard/ShipmentTrendsChart.vue";
import StatusDistributionChart from "@/components/dashboard/StatusDistributionChart.vue";
import UnassignedShipmentsCard from "@/components/dashboard/UnassignedShipmentsCard.vue";
import RecentShipmentsTable from "@/components/dashboard/RecentShipmentsTable.vue";
import RecentTrackingFeed from "@/components/dashboard/RecentTrackingFeed.vue";
import { fetchDashboardOverview } from "@/services/dashboard/dashboardService";
import { extractApiError } from "@/services/api/client";

const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
  queryKey: ["admin-dashboard-overview"],
  queryFn: fetchDashboardOverview,
});
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
          Dashboard Operasional
        </h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Ringkasan performa pengiriman, distribusi status, dan aktivitas kurir
          GeTaTrack secara real-time.
        </p>
      </div>

      <Button
        variant="outline"
        size="sm"
        :disabled="isFetching"
        class="self-start border-[#E2E8F0] bg-white text-xs font-semibold text-[#0F172A] hover:bg-slate-50 sm:self-auto"
        @click="() => refetch()"
      >
        <RefreshCw
          :class="['mr-2 h-3.5 w-3.5', isFetching ? 'animate-spin' : '']"
        />
        {{ isFetching ? "Memuat..." : "Segarkan Data" }}
      </Button>
    </div>

    <!-- Error State -->
    <div
      v-if="isError"
      class="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    >
      <div class="flex items-center gap-2.5">
        <AlertCircle class="h-5 w-5 shrink-0 text-red-600" />
        <span>{{ extractApiError(error) }}</span>
      </div>
      <Button
        size="sm"
        variant="outline"
        class="border-red-300 bg-white text-xs text-red-700 hover:bg-red-100"
        @click="() => refetch()"
      >
        Coba Lagi
      </Button>
    </div>

    <!-- 8 KPI Cards -->
    <KpiCardGrid :kpis="data?.kpis" :loading="isLoading" />

    <!-- Charts Row -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <ShipmentTrendsChart
          :statistics="data?.shipment_statistics"
          :loading="isLoading"
        />
      </div>
      <div>
        <StatusDistributionChart
          :distribution="data?.status_distribution"
          :loading="isLoading"
        />
      </div>
    </div>

    <!-- Operational Tables & Activity Row -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <RecentShipmentsTable
          :shipments="data?.recent_shipments"
          :loading="isLoading"
        />
      </div>

      <div class="space-y-6">
        <UnassignedShipmentsCard
          :shipments="data?.unassigned_shipments"
          :total-unassigned="data?.kpis.unassigned_shipments ?? 0"
          :loading="isLoading"
        />

        <RecentTrackingFeed
          :activities="data?.recent_tracking_activities"
          :loading="isLoading"
        />
      </div>
    </div>
  </div>
</template>