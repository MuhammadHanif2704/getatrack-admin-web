<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { BookUser, Pencil, Plus, Search, Trash2, X } from "lucide-vue-next";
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
import type { CityItem, ContactCategoryItem, ContactItem } from "@/types/masterData";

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
  queryKey: ["admin-master-contacts", queryParams],
  queryFn: () => fetchMasterData<ContactItem>("contacts", queryParams.value),
});

const { data: categories } = useQuery({
  queryKey: ["admin-master-contact-categories-all"],
  queryFn: () => fetchAllMasterData<ContactCategoryItem>("contact-categories"),
});

const { data: cities } = useQuery({
  queryKey: ["admin-master-cities-all"],
  queryFn: () => fetchAllMasterData<CityItem>("cities"),
});

const isFormOpen = ref(false);
const editingItem = ref<ContactItem | null>(null);

const form = reactive({
  code: "",
  name: "",
  company_name: "",
  contact_category_id: "" as string | number,
  city_id: "" as string | number,
  phone: "",
  email: "",
  address: "",
  postal_code: "",
  is_active: true,
});

function openCreate() {
  editingItem.value = null;
  form.code = "";
  form.name = "";
  form.company_name = "";
  form.contact_category_id = categories.value?.[0]?.id || "";
  form.city_id = cities.value?.[0]?.id || "";
  form.phone = "";
  form.email = "";
  form.address = "";
  form.postal_code = "";
  form.is_active = true;
  isFormOpen.value = true;
}

function openEdit(item: ContactItem) {
  editingItem.value = item;
  form.code = item.code;
  form.name = item.name;
  form.company_name = item.company_name || "";
  form.contact_category_id = item.contact_category_id || "";
  form.city_id = item.city_id || "";
  form.phone = item.phone;
  form.email = item.email || "";
  form.address = item.address;
  form.postal_code = item.postal_code || "";
  form.is_active = item.is_active;
  isFormOpen.value = true;
}

const saveMutation = useMutation({
  mutationFn: async () => {
    const payload = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      company_name: form.company_name.trim() || null,
      contact_category_id: form.contact_category_id ? Number(form.contact_category_id) : null,
      city_id: form.city_id ? Number(form.city_id) : null,
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      address: form.address.trim(),
      postal_code: form.postal_code.trim() || null,
      is_active: form.is_active,
    };
    if (editingItem.value) {
      return updateMasterData<ContactItem>("contacts", editingItem.value.id, payload);
    }
    return createMasterData<ContactItem>("contacts", payload);
  },
  onSuccess: () => {
    toastSuccess(editingItem.value ? "Data kontak diperbarui" : "Data kontak ditambahkan");
    isFormOpen.value = false;
    queryClient.invalidateQueries({ queryKey: ["admin-master-contacts"] });
    queryClient.invalidateQueries({ queryKey: ["admin-shipment-form-options"] });
  },
  onError: (err) => toastError("Gagal menyimpan data kontak", extractApiError(err)),
});

const deleteMutation = useMutation({
  mutationFn: (id: number) => deleteMasterData("contacts", id),
  onSuccess: () => {
    toastSuccess("Data kontak dihapus");
    queryClient.invalidateQueries({ queryKey: ["admin-master-contacts"] });
    queryClient.invalidateQueries({ queryKey: ["admin-shipment-form-options"] });
  },
  onError: (err) => toastError("Gagal menghapus data kontak", extractApiError(err)),
});

function handleDelete(item: ContactItem) {
  if (!window.confirm(`Hapus kontak ${item.name} (${item.code})?`)) return;
  deleteMutation.mutate(item.id);
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">Data Kontak</h1>
        <p class="mt-1 text-sm text-[#64748B]">
          Buku alamat pengirim dan penerima tetap untuk pengisian cepat saat menerbitkan resi.
        </p>
      </div>
      <Button
        size="sm"
        class="self-start bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43] sm:self-auto"
        @click="openCreate"
      >
        <Plus class="mr-2 h-4 w-4" />
        Tambah Kontak
      </Button>
    </div>

    <!-- Filter -->
    <div class="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-12">
      <div class="relative sm:col-span-8">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <Input
          v-model="search"
          placeholder="Cari kode, nama kontak, perusahaan, telepon, atau alamat..."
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
        <BookUser class="h-9 w-9 text-[#94A3B8]" />
        <p class="mt-2.5 text-sm font-semibold text-[#0F172A]">Belum Ada Data Kontak</p>
        <p class="mt-1 text-xs text-[#64748B]">Tambahkan kontak pelanggan atau mitra pengiriman.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <th class="px-6 py-3.5">Kode</th>
              <th class="px-4 py-3.5">Nama & Perusahaan</th>
              <th class="px-4 py-3.5">Kategori</th>
              <th class="px-4 py-3.5">Telepon & Email</th>
              <th class="px-4 py-3.5">Kota & Alamat</th>
              <th class="px-4 py-3.5">Status</th>
              <th class="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E2E8F0]">
            <tr v-for="item in data.data" :key="item.id" class="hover:bg-slate-50/80">
              <td class="whitespace-nowrap px-6 py-3.5 font-mono text-xs font-bold text-[#173B63]">
                {{ item.code }}
              </td>
              <td class="px-4 py-3.5">
                <p class="text-xs font-semibold text-[#0F172A]">{{ item.name }}</p>
                <p v-if="item.company_name" class="text-[11px] text-[#64748B]">{{ item.company_name }}</p>
              </td>
              <td class="whitespace-nowrap px-4 py-3.5 text-xs text-[#0F172A]">
                {{ item.category?.name || "-" }}
              </td>
              <td class="whitespace-nowrap px-4 py-3.5">
                <p class="text-xs font-medium text-[#0F172A] tabular-nums">{{ item.phone }}</p>
                <p v-if="item.email" class="text-[11px] text-[#64748B]">{{ item.email }}</p>
              </td>
              <td class="max-w-[240px] px-4 py-3.5">
                <p class="text-xs font-medium text-[#0F172A]">{{ item.city?.name || "-" }}</p>
                <p class="truncate text-[11px] text-[#64748B]">{{ item.address }}</p>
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
      <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle class="text-base font-bold text-[#0F172A]">
            {{ editingItem ? "Edit Data Kontak" : "Tambah Kontak Baru" }}
          </DialogTitle>
          <DialogDescription class="text-xs text-[#64748B]">
            Kontak aktif akan muncul pada opsi isi cepat di form Buat Resi.
          </DialogDescription>
        </DialogHeader>

        <form class="space-y-3.5 pt-1" @submit.prevent="saveMutation.mutate()">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Kode Kontak *</label>
              <Input v-model="form.code" required placeholder="CNT-004" class="h-9 border-[#E2E8F0] font-mono text-xs uppercase" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Kategori Kontak</label>
              <select v-model="form.contact_category_id" class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]">
                <option value="">-- Pilih Kategori --</option>
                <option v-for="cat in categories || []" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Nama Kontak *</label>
              <Input v-model="form.name" required placeholder="Nama PIC / Toko" class="h-9 border-[#E2E8F0] text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Nama Perusahaan</label>
              <Input v-model="form.company_name" placeholder="PT / CV (Opsional)" class="h-9 border-[#E2E8F0] text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">No. Telepon *</label>
              <Input v-model="form.phone" required placeholder="0812xxxxxxxx" class="h-9 border-[#E2E8F0] text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Email</label>
              <Input v-model="form.email" type="email" placeholder="email@domain.com" class="h-9 border-[#E2E8F0] text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Kota</label>
              <select v-model="form.city_id" class="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]">
                <option value="">-- Pilih Kota --</option>
                <option v-for="ct in cities || []" :key="ct.id" :value="ct.id">{{ ct.name }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Kode Pos</label>
              <Input v-model="form.postal_code" placeholder="17530" class="h-9 border-[#E2E8F0] text-xs" />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-[#0F172A]">Alamat Lengkap *</label>
            <textarea
              v-model="form.address"
              required
              rows="2"
              placeholder="Jalan, nomor gedung, kecamatan..."
              class="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#173B63] focus:outline-none"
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
            <Button type="submit" size="sm" :disabled="saveMutation.isPending.value" class="bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43]">
              {{ saveMutation.isPending.value ? "Menyimpan..." : "Simpan" }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>