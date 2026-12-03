<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { MapPinned, Pencil, Plus, Search, Trash2, X } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DataPagination from "@/components/common/DataPagination.vue";
import {
  createMasterData,
  deleteMasterData,
  fetchAllMasterData,
  fetchMasterData,
  updateMasterData,
} from "@/services/masterData/masterDataService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import type { CityItem, ServiceAreaItem } from "@/types/masterData";

const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const page = ref(1);
const search = ref("");
const statusFilter = ref("");

const queryParams = computed(() => ({
  page: page.value,
  per_page: 15,
  search: search.value || undefined,
  is_active: statusFilter.value || undefined,
}));

const { data, isLoading } = useQuery({
  queryKey: ["admin-master-service-areas", queryParams],
  queryFn: () => fetchMasterData<ServiceAreaItem>("service-areas", queryParams.value),
});

const { data: cities } = useQuery({
  queryKey: ["admin-master-cities-all"],
  queryFn: () => fetchAllMasterData<CityItem>("cities"),
});

const isFormOpen = ref(false);
const editingItem = ref<ServiceAreaItem | null>(null);

const form = reactive({
  code: "",
  name: "",
  city_id: "" as string | number,
  hub_name: "",
  coverage_districts: "",
  is_active: true,
});

function openCreate() {
  editingItem.value = null;
  form.code = "";
  form.name = "";
  form.city_id = cities.value?.[0]?.id || "";
  form.hub_name = "";
  form.coverage_districts = "";
  form.is_active = true;
  isFormOpen.value = true;
}

function openEdit(item: ServiceAreaItem) {
  editingItem.value = item;
  form.code = item.code;
  form.name = item.name;
  form.city_id = item.city_id || "";
  form.hub_name = item.hub_name;
  form.coverage_districts = item.coverage_districts || "";
  form.is_active = item.is_active;
  isFormOpen.value = true;
}

const saveMutation = useMutation({
  mutationFn: async () => {
    const payload = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      city_id: form.city_id ? Number(form.city_id) : null,
      hub_name: form.hub_name.trim(),
      coverage_districts: form.coverage_districts.trim() || null,
      is_active: form.is_active,
    };
    if (editingItem.value) {
      return updateMasterData<ServiceAreaItem>("service-areas", editingItem.value.id, payload);
    }
    return createMasterData<ServiceAreaItem>("service-areas", payload);
  },
  onSuccess: () => {
    toastSuccess(editingItem.value ? "Area layanan diperbarui" : "Area layanan ditambahkan");
    isFormOpen.value = false;
    queryClient.invalidateQueries({ queryKey: ["admin-master-service-areas"] });
  },
  onError: (err) => toastError("Gagal menyimpan area layanan", extractApiError(err)),
});

const deleteMutation = useMutation({
  mutationFn: (id: number) => deleteMasterData("service-areas", id),
  onSuccess: () => {
    toastSuccess("Area layanan dihapus");
    queryClient.invalidateQueries({ queryKey: ["admin-master-service-areas"] });
  },
  onError: (err) => toastError("Gagal menghapus area layanan", extractApiError(err)),
});

function handleDelete(item: ServiceAreaItem) {
  if (!window.confirm(`Hapus area layanan ${item.name} (${item.code})?`)) return;
  deleteMutation.mutate(item.id);
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">Area Layanan</h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Pemetaan zona distribusi, hub penanggung jawab, dan cakupan kecamatan operasional.
        </p>
      </div>
      <Button
        size="sm"
        class="self-start bg-[#1644E8] text-xs font-semibold text-white hover:bg-[#1236B8] sm:self-auto"
        @click="openCreate"
      >
        <Plus class="mr-2 h-4 w-4" />
        Tambah Area
      </Button>
    </div>

    <!-- Filter -->
    <div class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-12">
      <div class="relative sm:col-span-8">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <Input
          v-model="search"
          placeholder="Cari kode area, nama zona, hub, atau kecamatan..."
          class="h-9 border-[#E2E8F0] pl-9 text-xs"
          @update:model-value="page = 1"
        />
      </div>
      <div class="flex items-center gap-2 sm:col-span-4">
        <select
          v-model="statusFilter"
          class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
          @change="page = 1"
        >
          <option value="">Semua Status</option>
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
        </select>
        <Button
          v-if="search || statusFilter"
          variant="outline"
          size="sm"
          class="h-9 shrink-0 border-[#E2E8F0] px-2.5"
          @click="search = ''; statusFilter = ''; page = 1"
        >
          <X class="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-xl border border-[#E2E8F0] bg-white">
      <div v-if="isLoading" class="space-y-3 p-6">
        <Skeleton v-for="idx in 5" :key="idx" class="h-11 w-full rounded-md" />
      </div>

      <div
        v-else-if="!data?.data || data.data.length === 0"
        class="flex flex-col items-center justify-center py-14 text-center"
      >
        <MapPinned class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">Belum Ada Area Layanan</p>
        <p class="mt-1 text-xs text-[#64748B]">Tambahkan zona distribusi dan hub operasional.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <th class="px-6 py-3.5">Kode Area</th>
              <th class="px-4 py-3.5">Nama Zona / Area</th>
              <th class="px-4 py-3.5">Kota</th>
              <th class="px-4 py-3.5">Hub Penanggung Jawab</th>
              <th class="px-4 py-3.5">Cakupan Kecamatan</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E2E8F0]">
            <tr v-for="item in data.data" :key="item.id" class="hover:bg-slate-50/80">
              <td class="whitespace-nowrap px-6 py-3.5 font-mono text-xs font-bold text-[#1644E8]">
                {{ item.code }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-[#0F172A]">
                {{ item.name }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
                {{ item.city?.name || "-" }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[#1644E8]">
                {{ item.hub_name }}
              </td>
              <td class="max-w-[240px] px-4 py-3.5 text-xs text-[#64748B]">
                {{ item.coverage_districts || "-" }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5">
                <span
                  :class="[
                    'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    item.is_active
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-100 text-slate-600',
                  ]"
                >
                  {{ item.is_active ? "Aktif" : "Nonaktif" }}
                </span>
              </td>
              <td class="whitespace-nowrap px-6 py-3.5 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <Button variant="outline" size="sm" class="h-8 border-[#E2E8F0] px-2.5 text-xs" @click="openEdit(item)">
                    <Pencil class="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    class="h-8 border-[#E2E8F0] px-2.5 text-xs text-red-600 hover:bg-red-50"
                    @click="handleDelete(item)"
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DataPagination :meta="data?.meta" @page-change="(p) => (page = p)" />
    </div>

    <!-- Modal Form -->
    <Dialog v-model:open="isFormOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-base font-bold text-[#0F172A]">
            {{ editingItem ? "Edit Area Layanan" : "Tambah Area Layanan" }}
          </DialogTitle>
          <DialogDescription class="text-xs text-[#64748B]">
            Tentukan zona distribusi, hub operasional, dan daftar kecamatan yang dicakup.
          </DialogDescription>
        </DialogHeader>

        <form class="space-y-4 pt-1" @submit.prevent="saveMutation.mutate()">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Kode Area *</label>
              <Input v-model="form.code" required placeholder="AREA-BKS-03" class="h-9 border-[#E2E8F0] font-mono text-xs uppercase" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Kota</label>
              <select v-model="form.city_id" class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]">
                <option value="">-- Pilih Kota --</option>
                <option v-for="ct in cities || []" :key="ct.id" :value="ct.id">{{ ct.name }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Nama Zona / Area *</label>
            <Input v-model="form.name" required placeholder="Zona Tambun & Setu" class="h-9 border-[#E2E8F0] text-xs" />
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Hub Penanggung Jawab *</label>
            <Input v-model="form.hub_name" required placeholder="Hub Cikarang Industrial" class="h-9 border-[#E2E8F0] text-xs" />
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Cakupan Kecamatan</label>
            <textarea
              v-model="form.coverage_districts"
              rows="2"
              placeholder="Tambun Selatan, Tambun Utara, Setu..."
              class="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#1644E8] focus:outline-none"
            />
          </div>

          <label class="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
            <input v-model="form.is_active" type="checkbox" class="h-4 w-4 rounded border-[#CBD5E1]" />
            Status Aktif
          </label>

          <DialogFooter class="gap-2">
            <Button type="button" variant="outline" size="sm" class="border-[#E2E8F0] text-xs" @click="isFormOpen = false">
              Batal
            </Button>
            <Button type="submit" size="sm" :disabled="saveMutation.isPending.value" class="bg-[#1644E8] text-xs font-semibold text-white hover:bg-[#1236B8]">
              {{ saveMutation.isPending.value ? "Menyimpan..." : "Simpan" }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>