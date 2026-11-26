<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchAdminProfile,
  updateAdminPassword,
  updateAdminProfile,
} from "@/services/profile/profileService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import { useAuthStore } from "@/stores/authStore";
import { formatDateTime } from "@/utils/formatters";

const queryClient = useQueryClient();
const authStore = useAuthStore();
const { toastSuccess, toastError } = useToast();

const { data: profile, isLoading } = useQuery({
  queryKey: ["admin-profile"],
  queryFn: fetchAdminProfile,
});

const profileForm = reactive({
  name: "",
  email: "",
  phone: "",
});

watch(
  profile,
  (val) => {
    if (val) {
      profileForm.name = val.name || "";
      profileForm.email = val.email || "";
      profileForm.phone = val.phone || "";
    }
  },
  { immediate: true },
);

const passwordForm = reactive({
  current_password: "",
  password: "",
  password_confirmation: "",
});

const showCurrentPwd = ref(false);
const showNewPwd = ref(false);
const showConfirmPwd = ref(false);

const initials = computed(() => {
  const name = profileForm.name || profile.value?.name || "AG";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
});

const updateProfileMutation = useMutation({
  mutationFn: () =>
    updateAdminProfile({
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim() || null,
    }),
  onSuccess: (updated) => {
    toastSuccess("Profil administrator berhasil diperbarui");
    queryClient.setQueryData(["admin-profile"], updated);

    const storeAny = authStore as unknown as {
      user?: Record<string, unknown> | null;
    };
    if (storeAny.user && typeof storeAny.user === "object") {
      storeAny.user = {
        ...storeAny.user,
        name: updated.name,
        email: updated.email,
      };
    }
  },
  onError: (err) => {
    toastError("Gagal memperbarui profil", extractApiError(err));
  },
});

const updatePasswordMutation = useMutation({
  mutationFn: () =>
    updateAdminPassword({
      current_password: passwordForm.current_password,
      password: passwordForm.password,
      password_confirmation: passwordForm.password_confirmation,
    }),
  onSuccess: () => {
    toastSuccess("Password berhasil diperbarui");
    passwordForm.current_password = "";
    passwordForm.password = "";
    passwordForm.password_confirmation = "";
  },
  onError: (err) => {
    toastError("Gagal mengganti password", extractApiError(err));
  },
});

function handleSaveProfile() {
  if (!profileForm.name.trim() || !profileForm.email.trim()) {
    toastError("Validasi gagal", "Nama lengkap dan email wajib diisi.");
    return;
  }
  updateProfileMutation.mutate();
}

function handleChangePassword() {
  if (
    !passwordForm.current_password ||
    !passwordForm.password ||
    !passwordForm.password_confirmation
  ) {
    toastError("Validasi gagal", "Semua kolom password wajib diisi.");
    return;
  }
  if (passwordForm.password.length < 8) {
    toastError("Validasi gagal", "Password baru minimal 8 karakter.");
    return;
  }
  if (passwordForm.password !== passwordForm.password_confirmation) {
    toastError("Validasi gagal", "Konfirmasi password baru tidak cocok.");
    return;
  }
  updatePasswordMutation.mutate();
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-[#0F172A]">
        Profil Administrator
      </h1>
      <p class="mt-1 text-sm text-[#64748B]">
        Kelola informasi identitas akun dan keamanan kata sandi portal admin GeTaTrack.
      </p>
    </div>

    <div v-if="isLoading" class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Skeleton class="h-72 rounded-xl lg:col-span-4" />
      <Skeleton class="h-96 rounded-xl lg:col-span-8" />
    </div>

    <div v-else class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Kartu Ringkasan Akun -->
      <div class="lg:col-span-4">
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div class="flex flex-col items-center text-center">
            <div
              class="flex h-20 w-20 items-center justify-center rounded-full bg-[#173B63] text-2xl font-bold tracking-wider text-white"
            >
              {{ initials }}
            </div>
            <h2 class="mt-4 text-lg font-bold text-[#0F172A]">
              {{ profile?.name || "Admin GeTaTrack" }}
            </h2>
            <span
              class="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-xs font-semibold text-[#173B63]"
            >
              <ShieldCheck class="h-3.5 w-3.5" />
              Administrator
            </span>
          </div>

          <div class="mt-6 space-y-3 border-t border-slate-100 pt-5 text-xs">
            <div class="flex items-center gap-2.5 text-[#334155]">
              <Mail class="h-4 w-4 shrink-0 text-[#64748B]" />
              <span class="truncate">{{ profile?.email || "-" }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-[#334155] tabular-nums">
              <Phone class="h-4 w-4 shrink-0 text-[#64748B]" />
              <span>{{ profile?.phone || "Nomor telepon belum diatur" }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-[#64748B] tabular-nums">
              <Calendar class="h-4 w-4 shrink-0" />
              <span>
                Terdaftar:
                {{ profile?.created_at ? formatDateTime(profile.created_at) : "-" }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Kolom Form Edit Profil & Ganti Password -->
      <div class="space-y-6 lg:col-span-8">
        <!-- Form Informasi Profil -->
        <form
          class="rounded-xl border border-[#E2E8F0] bg-white p-6"
          @submit.prevent="handleSaveProfile"
        >
          <div class="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <User class="h-4 w-4 text-[#173B63]" />
            <h3 class="text-sm font-bold text-[#0F172A]">
              Informasi Pribadi
            </h3>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Nama Lengkap <span class="text-red-500">*</span>
              </label>
              <Input
                v-model="profileForm.name"
                type="text"
                placeholder="Nama lengkap administrator"
                class="h-9 border-[#E2E8F0] text-xs"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Alamat Email <span class="text-red-500">*</span>
              </label>
              <Input
                v-model="profileForm.email"
                type="email"
                placeholder="admin@getatrack.id"
                class="h-9 border-[#E2E8F0] text-xs"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Nomor Telepon
              </label>
              <Input
                v-model="profileForm.phone"
                type="text"
                placeholder="08xxxxxxxxxx"
                class="h-9 border-[#E2E8F0] text-xs"
              />
            </div>
          </div>

          <div class="mt-5 flex justify-end">
            <Button
              type="submit"
              size="sm"
              :disabled="updateProfileMutation.isPending.value"
              class="bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43]"
            >
              <Save class="mr-1.5 h-3.5 w-3.5" />
              {{
                updateProfileMutation.isPending.value
                  ? "Menyimpan..."
                  : "Simpan Perubahan"
              }}
            </Button>
          </div>
        </form>

        <!-- Form Keamanan / Ganti Password -->
        <form
          class="rounded-xl border border-[#E2E8F0] bg-white p-6"
          @submit.prevent="handleChangePassword"
        >
          <div class="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound class="h-4 w-4 text-[#173B63]" />
            <h3 class="text-sm font-bold text-[#0F172A]">
              Keamanan & Kata Sandi
            </h3>
          </div>

          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Password Saat Ini <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <Input
                  v-model="passwordForm.current_password"
                  :type="showCurrentPwd ? 'text' : 'password'"
                  placeholder="Masukkan password saat ini"
                  class="h-9 border-[#E2E8F0] pr-9 text-xs"
                />
                <button
                  type="button"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                  @click="showCurrentPwd = !showCurrentPwd"
                >
                  <EyeOff v-if="showCurrentPwd" class="h-4 w-4" />
                  <Eye v-else class="h-4 w-4" />
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Password Baru <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <Input
                    v-model="passwordForm.password"
                    :type="showNewPwd ? 'text' : 'password'"
                    placeholder="Minimal 8 karakter"
                    class="h-9 border-[#E2E8F0] pr-9 text-xs"
                  />
                  <button
                    type="button"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                    @click="showNewPwd = !showNewPwd"
                  >
                    <EyeOff v-if="showNewPwd" class="h-4 w-4" />
                    <Eye v-else class="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Konfirmasi Password Baru <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <Input
                    v-model="passwordForm.password_confirmation"
                    :type="showConfirmPwd ? 'text' : 'password'"
                    placeholder="Ulangi password baru"
                    class="h-9 border-[#E2E8F0] pr-9 text-xs"
                  />
                  <button
                    type="button"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                    @click="showConfirmPwd = !showConfirmPwd"
                  >
                    <EyeOff v-if="showConfirmPwd" class="h-4 w-4" />
                    <Eye v-else class="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-5 flex justify-end">
            <Button
              type="submit"
              size="sm"
              :disabled="updatePasswordMutation.isPending.value"
              class="bg-[#173B63] text-xs font-semibold text-white hover:bg-[#102A43]"
            >
              <KeyRound class="mr-1.5 h-3.5 w-3.5" />
              {{
                updatePasswordMutation.isPending.value
                  ? "Memperbarui..."
                  : "Perbarui Password"
              }}
            </Button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>