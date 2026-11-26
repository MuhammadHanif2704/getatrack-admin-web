<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  PackageCheck,
  ShieldCheck,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAdmin } from "@/services/auth/authService";
import { extractApiError } from "@/services/api/client";
import { useAuthStore } from "@/stores/authStore";

const router = useRouter();
const authStore = useAuthStore();

const showPassword = ref(false);
const serverError = ref<string | null>(null);

const loginSchema = toTypedSchema(
  z.object({
    email: z
      .string()
      .min(1, "Email administrator wajib diisi.")
      .email("Format email tidak valid."),
    password: z
      .string()
      .min(1, "Kata sandi wajib diisi.")
      .min(6, "Kata sandi minimal 6 karakter."),
  })
);

const { handleSubmit, errors, defineField, isSubmitting } = useForm({
  validationSchema: loginSchema,
  initialValues: {
    email: "",
    password: "",
  },
});

const [email, emailAttrs] = defineField("email");
const [password, passwordAttrs] = defineField("password");

const onSubmit = handleSubmit(async (values) => {
  serverError.value = null;

  try {
    const response = await loginAdmin({
      email: values.email.trim(),
      password: values.password,
    });

    const user = response.data.user;
    const token = response.data.token;

    if (user.role !== "admin") {
      serverError.value =
        "Akses ditolak. Portal ini hanya diperuntukkan bagi akun Administrator.";
      return;
    }

    if (!user.is_active) {
      serverError.value =
        "Akun administrator Anda sedang dinonaktifkan. Hubungi super admin.";
      return;
    }

    authStore.setSession(token, user);
    await router.push("/dashboard");
  } catch (error) {
    serverError.value = extractApiError(error);
  }
});
</script>

<template>
  <div class="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
    <!-- Left Corporate Brand Panel -->
    <div
      class="hidden w-[44%] flex-col justify-between bg-[#173B63] p-12 text-white lg:flex"
    >
      <div class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white"
        >
          <PackageCheck class="h-6 w-6" />
        </div>
        <div>
          <p class="text-lg font-bold tracking-tight">GeTaTrack</p>
          <p class="text-xs text-slate-300">Enterprise Logistics Suite</p>
        </div>
      </div>

      <div class="max-w-md space-y-5">
        <div
          class="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200"
        >
          <ShieldCheck class="h-3.5 w-3.5 text-emerald-400" />
          Administrator Control Tower
        </div>
        <h1 class="text-3xl font-bold leading-tight tracking-tight">
          Kendali Penuh Operasional Pengiriman & Distribusi
        </h1>
        <p class="text-sm leading-relaxed text-slate-300">
          Kelola penerbitan resi AWB, penyusunan manifest harian, penugasan
          kurir lapangan, hingga verifikasi Proof of Delivery secara terpusat
          dan real-time.
        </p>
      </div>

      <div class="border-t border-white/10 pt-6 text-xs text-slate-300">
        GeTaTrack Logistics Management System &copy; 2026
      </div>
    </div>

    <!-- Right Login Form Panel -->
    <div class="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div class="w-full max-w-md">
        <!-- Mobile Brand Header -->
        <div class="mb-8 flex items-center gap-3 lg:hidden">
          <div
            class="flex h-10 w-10 items-center justify-center rounded-lg bg-[#173B63] text-white"
          >
            <PackageCheck class="h-6 w-6" />
          </div>
          <div>
            <p class="text-lg font-bold tracking-tight text-[#0F172A]">
              GeTaTrack
            </p>
            <p class="text-xs text-[#64748B]">Admin Web Portal</p>
          </div>
        </div>

        <div class="rounded-xl border border-[#E2E8F0] bg-white p-8">
          <div class="mb-6">
            <h2 class="text-xl font-bold tracking-tight text-[#0F172A]">
              Masuk ke Admin Portal
            </h2>
            <p class="mt-1.5 text-sm text-[#64748B]">
              Gunakan kredensial akun Administrator yang terdaftar pada sistem.
            </p>
          </div>

          <div
            v-if="serverError"
            class="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
          >
            <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span class="leading-relaxed">{{ serverError }}</span>
          </div>

          <form class="space-y-4" @submit="onSubmit">
            <div class="space-y-1.5">
              <Label for="email" class="text-xs font-semibold text-[#0F172A]">
                Alamat Email
              </Label>
              <div class="relative">
                <Mail
                  class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                />
                <Input
                  id="email"
                  v-model="email"
                  v-bind="emailAttrs"
                  type="email"
                  autocomplete="email"
                  placeholder="admin@getatrack.id"
                  class="h-10 border-[#E2E8F0] pl-9 text-sm focus-visible:ring-[#2563EB]"
                />
              </div>
              <p v-if="errors.email" class="text-xs text-red-600">
                {{ errors.email }}
              </p>
            </div>

            <div class="space-y-1.5">
              <Label for="password" class="text-xs font-semibold text-[#0F172A]">
                Kata Sandi
              </Label>
              <div class="relative">
                <Lock
                  class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                />
                <Input
                  id="password"
                  v-model="password"
                  v-bind="passwordAttrs"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Masukkan kata sandi"
                  class="h-10 border-[#E2E8F0] pl-9 pr-10 text-sm focus-visible:ring-[#2563EB]"
                />
                <button
                  type="button"
                  tabindex="-1"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" class="h-4 w-4" />
                  <Eye v-else class="h-4 w-4" />
                </button>
              </div>
              <p v-if="errors.password" class="text-xs text-red-600">
                {{ errors.password }}
              </p>
            </div>

            <Button
              type="submit"
              :disabled="isSubmitting"
              class="mt-2 h-10 w-full bg-[#173B63] text-sm font-semibold text-white hover:bg-[#102A43]"
            >
              <Loader2 v-if="isSubmitting" class="mr-2 h-4 w-4 animate-spin" />
              {{ isSubmitting ? "Memverifikasi Akun..." : "Masuk" }}
            </Button>
          </form>
        </div>

        <p class="mt-6 text-center text-xs text-[#64748B]">
          Akses terbatas khusus staf Administrator GeTaTrack. Akun kurir
          menggunakan aplikasi seluler GeTaTrack.
        </p>
      </div>
    </div>
  </div>
</template>