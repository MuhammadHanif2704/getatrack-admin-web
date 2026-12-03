<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  Search,
  Truck,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DataPagination from "@/components/common/DataPagination.vue";
import CourierFormDialog from "@/components/couriers/CourierFormDialog.vue";
import {
  createCourier,
  fetchCouriers,
  toggleCourierActive,
  updateCourier,
} from "@/services/couriers/courierService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import type { CourierFormPayload, CourierItem } from "@/types/operational";

const router = useRouter();
const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const page = ref(1);
const search = ref("");
const activeFilter = ref("");

const queryParams = computed(() => ({
  page: page.value,
  per_page: 15,
  search: search.value || undefined,
  is_active: activeFilter.value || undefined,
}));

const { data, isLoading } = useQuery({
  queryKey: ["admin-couriers", queryParams],
  queryFn: () => fetchCouriers(queryParams.value),
});

const isFormOpen = ref(false);
const editingCourier = ref<CourierItem | null>(null);

const saveMutation = useMutation({
  mutationFn: (payload: CourierFormPayload) => {
    if (editingCourier.value) {
      return updateCourier(editingCourier.value.id, payload);
    }
    return createCourier(payload);
  },
  onSuccess: () => {
    toastSuccess(
      editingCourier.value
        ? "Data kurir berhasil diperbarui"
        : "Akun kurir baru berhasil ditambahkan"
    );
    isFormOpen.value = false;
    editingCourier.value = null;
    queryClient.invalidateQueries({ queryKey: ["admin-couriers"] });
    queryClient.invalidateQueries({ queryKey: ["admin-shipment-form-options"] });
  },
  onError: (err) => {
    toastError("Gagal menyimpan data kurir", extractApiError(err));
  },
});

const toggleMutation = useMutation({
  mutationFn: (id: number) => toggleCourierActive(id),
  onSuccess: () => {
    toastSuccess("Status aktif kurir berhasil diubah");
    queryClient.invalidateQueries({ queryKey: ["admin-couriers"] });
    queryClient.invalidateQueries({ queryKey: ["admin-shipment-form-options"] });
  },
  onError: (err) => {
    toastError("Gagal mengubah status kurir", extractApiError(err));
  },
});
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
          Couriers
        </h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Manajemen akun kurir lapangan, armada kendaraan, dan performa
          pengantaran.
        </p>
      </div>

      <Button
        size="sm"
        class="self-start bg-[#1644E8] text-xs font-semibold text-white hover:bg-[#1236B8] sm:self-auto"
        @click="
          editingCourier = null;
          isFormOpen = true;
        "
      >
        <Plus class="mr-2 h-4 w-4" />
        Tambah Kurir
      </Button>
    </div>

    <!-- Search & Filter -->
    <div
      class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-3"
    >
      <div class="relative sm:col-span-2">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        />
        <Input
          v-model="search"
          placeholder="Cari nama kurir, kode kurir, email, atau plat nomor..."
          class="h-9 border-[#E2E8F0] pl-9 text-xs"
          @update:model-value="page = 1"
        />
      </div>

      <select
        v-model="activeFilter"
        class="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
        @change="page = 1"
      >
        <option value="">Semua Status Akun</option>
        <option value="true">Aktif</option>
        <option value="false">Nonaktif</option>
      </select>
    </div>

    <!-- Couriers Table -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div v-if="isLoading" class="space-y-3 p-6">
        <Skeleton v-for="idx in 5" :key="idx" class="h-11 w-full rounded-md" />
      </div>

      <div
        v-else-if="!data?.data || data.data.length === 0"
        class="flex flex-col items-center justify-center py-14 text-center"
      >
        <Truck class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">
          Belum Ada Data Kurir
        </p>
        <p class="mt-1 text-xs text-[#64748B]">
          Tambahkan akun kurir baru untuk mulai menugaskan pengiriman.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr
              class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              <th class="px-6 py-3.5">Kode & Nama Kurir</th>
              <th class="px-4 py-3.5">Kontak</th>
              <th class="px-4 py-3.5">Armada</th>
              <th class="px-4 py-3.5">Performa Tugas</th>
              <th class="px-4 py-3.5">Status Akun</th>
              <th class="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E2E8F0]">
            <tr
              v-for="item in data.data"
              :key="item.id"
              class="transition-colors hover:bg-slate-50/80"
            >
              <td class="px-6 py-3.5">
                <button
                  type="button"
                  class="text-left"
                  @click="router.push(`/couriers/${item.id}`)"
                >
                  <p class="text-xs font-bold text-[#0F172A] hover:text-[#2563EB]">
                    {{ item.name }}
                  </p>
                  <p class="font-mono text-[11px] text-[#64748B]">
                    {{ item.courier_code || "-" }}
                  </p>
                </button>
              </td>
              <td class="px-4 py-3.5 text-xs">
                <p class="text-[#0F172A]">{{ item.email }}</p>
                <p class="text-[11px] text-[#64748B]">{{ item.phone || "-" }}</p>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
                {{ item.vehicle_type || "-" }}
                <span
                  v-if="item.plate_number"
                  class="ml-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                >
                  {{ item.plate_number }}
                </span>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums">
                <span class="font-semibold text-emerald-700">
                  {{ item.delivered_shipments_count }} Delivered
                </span>
                <span class="text-[#64748B]">
                  / {{ item.shipments_count }} Total
                </span>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5">
                <span
                  :class="[
                    'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium',
                    item.is_active
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-100 text-slate-600',
                  ]"
                >
                  <span
                    :class="[
                      'h-1.5 w-1.5 rounded-full',
                      item.is_active ? 'bg-emerald-600' : 'bg-slate-400',
                    ]"
                  />
                  {{ item.is_active ? "Aktif" : "Nonaktif" }}
                </span>
              </td>
              <td class="whitespace-nowrap px-6 py-3.5 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="sm" class="h-8 w-8 p-0">
                      <MoreHorizontal class="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" class="w-44">
                    <DropdownMenuItem
                      class="cursor-pointer text-xs"
                      @click="router.push(`/couriers/${item.id}`)"
                    >
                      <Eye class="mr-2 h-3.5 w-3.5" />
                      Detail & Performa
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      class="cursor-pointer text-xs"
                      @click="
                        editingCourier = item;
                        isFormOpen = true;
                      "
                    >
                      <Pencil class="mr-2 h-3.5 w-3.5" />
                      Edit Kurir
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      class="cursor-pointer text-xs"
                      @click="toggleMutation.mutate(item.id)"
                    >
                      <Power class="mr-2 h-3.5 w-3.5" />
                      {{ item.is_active ? "Nonaktifkan Akun" : "Aktifkan Akun" }}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DataPagination :meta="data?.meta" @page-change="(p) => (page = p)" />
    </div>

    <CourierFormDialog
      v-model:open="isFormOpen"
      :edit-item="editingCourier"
      :submitting="saveMutation.isPending.value"
      @submit="(payload) => saveMutation.mutate(payload)"
    />
  </div>
</template>