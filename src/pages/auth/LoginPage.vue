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
  <div class="flex min-h-screen flex-col bg-[#F4F5F8] text-[#0F172A] lg:flex-row">
    <!-- Left Royal Blue Hero Panel -->
    <div
      class="relative hidden w-[48%] flex-col justify-between overflow-hidden px-12 py-12 text-white lg:flex"
      style="background: linear-gradient(145deg, #1E50F8 0%, #1644E8 55%, #0F32B8 100%);"
    >
      <!-- Dekorasi Dot-Grid Kiri Atas -->
      <svg
        class="pointer-events-none absolute left-6 top-6 h-32 w-32 text-white/15"
        fill="currentColor"
        viewBox="0 0 100 100"
      >
        <pattern
          id="login-dot-grid"
          x="0"
          y="0"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.6" />
        </pattern>
        <rect width="100" height="100" fill="url(#login-dot-grid)" />
      </svg>

      <!-- Dekorasi Gelombang Halus Latar Belakang -->
      <svg
        class="pointer-events-none absolute inset-0 h-full w-full opacity-15"
        viewBox="0 0 800 800"
        preserveAspectRatio="none"
      >
        <path
          d="M-100,530 C160,430 360,680 660,540 C760,490 830,445 900,465 L900,900 L-100,900 Z"
          fill="#FFFFFF"
        />
        <circle cx="690" cy="130" r="210" fill="#FFFFFF" fill-opacity="0.25" />
      </svg>

      <!-- Spacer Atas agar Konten Utama Tepat di Tengah -->
      <div class="h-4"></div>

      <!-- Konten Branding & Hero Terpusat -->
      <div class="relative z-10 mx-auto my-auto flex max-w-md flex-col items-center text-center">
        <div
          class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#1644E8] shadow-[0_14px_32px_rgba(9,25,89,0.28)]"
        >
          <PackageCheck class="h-9 w-9" />
        </div>

        <p class="text-3xl font-extrabold tracking-tight text-white">
          GeTaTrack
        </p>
        <p class="mt-1 text-sm font-medium text-blue-100/90">
          Enterprise Logistics Suite
        </p>

        <div
          class="mb-5 mt-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm"
        >
          <ShieldCheck class="h-3.5 w-3.5 text-emerald-300" />
          Administrator Control Tower
        </div>

        <h1 class="text-[28px] font-bold leading-snug tracking-tight text-white">
          Kendali Penuh Operasional Pengiriman & Distribusi
        </h1>

        <p class="mt-3.5 text-sm leading-relaxed text-blue-100/85">
          Kelola penerbitan resi AWB, penyusunan manifest harian, penugasan
          kurir lapangan, hingga verifikasi Proof of Delivery secara terpusat
          dan real-time.
        </p>
      </div>

      <!-- Footer Kiri -->
      <div class="relative z-10 border-t border-white/15 pt-5 text-center text-xs text-blue-100/80">
        GeTaTrack Logistics Management System &copy; 2026
      </div>
    </div>

    <!-- Right Login Form Panel -->
    <div class="flex flex-1 flex-col items-center justify-center bg-[#F4F5F8] px-6 py-12">
      <div class="w-full max-w-[430px]">
        <!-- Mobile Brand Header -->
        <div class="mb-8 flex flex-col items-center text-center lg:hidden">
          <div
            class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1644E8] text-white shadow-md shadow-blue-600/25"
          >
            <PackageCheck class="h-6 w-6" />
          </div>
          <p class="text-xl font-bold tracking-tight text-[#0F172A]">
            GeTaTrack
          </p>
          <p class="text-xs text-[#64748B]">Admin Web Portal</p>
        </div>

        <!-- Floating White Card -->
        <div
          class="rounded-2xl border border-[#E2E8F0]/90 bg-white p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] sm:p-10"
        >
          <div class="mb-7 text-center">
            <h2 class="text-[22px] font-bold tracking-tight text-[#0F172A]">
              Masuk ke Admin Portal
            </h2>
            <p class="mt-1.5 text-[13px] leading-relaxed text-[#64748B]">
              Gunakan kredensial akun Administrator yang terdaftar pada sistem.
            </p>
          </div>

          <div
            v-if="serverError"
            class="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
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
                  class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                />
                <Input
                  id="email"
                  v-model="email"
                  v-bind="emailAttrs"
                  type="email"
                  autocomplete="email"
                  placeholder="admin@getatrack.id"
                  class="h-10 rounded-xl border-[#E2E8F0] bg-white pl-10 text-sm focus-visible:border-[#1644E8] focus-visible:ring-[#1644E8]/20"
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
                  class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                />
                <Input
                  id="password"
                  v-model="password"
                  v-bind="passwordAttrs"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Masukkan kata sandi"
                  class="h-10 rounded-xl border-[#E2E8F0] bg-white pl-10 pr-10 text-sm focus-visible:border-[#1644E8] focus-visible:ring-[#1644E8]/20"
                />
                <button
                  type="button"
                  tabindex="-1"
                  class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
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
              class="mt-3 h-10 w-full rounded-xl bg-[#1644E8] text-sm font-semibold text-white shadow-[0_8px_20px_-4px_rgba(22,68,232,0.45)] transition-all hover:bg-[#1236B8]"
            >
              <Loader2 v-if="isSubmitting" class="mr-2 h-4 w-4 animate-spin" />
              {{ isSubmitting ? "Memverifikasi Akun..." : "Masuk" }}
            </Button>
          </form>
        </div>

        <p class="mt-6 text-center text-xs leading-relaxed text-[#64748B]">
          Akses terbatas khusus staf Administrator GeTaTrack. Akun kurir
          menggunakan aplikasi seluler GeTaTrack.
        </p>
      </div>
    </div>
  </div>
</template>