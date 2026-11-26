<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuery } from "@tanstack/vue-query";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  FileSignature,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/common/StatusBadge.vue";
import { fetchShipmentDetail } from "@/services/shipments/shipmentService";
import { formatDateTime, resolveStorageUrl } from "@/utils/formatters";

const route = useRoute();
const router = useRouter();
const shipmentId = computed(() => Number(route.params.id));

const { data: shipment, isLoading } = useQuery({
  queryKey: ["admin-shipment-detail", shipmentId],
  queryFn: () => fetchShipmentDetail(shipmentId.value),
});

const podPhotos = computed(() => {
  const pod = shipment.value?.proof_of_delivery;
  if (!pod) return [];
  const rawList = Array.isArray(pod.photo_urls)
    ? pod.photo_urls
    : Array.isArray(pod.photo_url)
      ? pod.photo_url
      : typeof pod.photo_url === "string" && pod.photo_url
        ? [pod.photo_url]
        : [];

  return rawList
    .map((item) => resolveStorageUrl(item))
    .filter((url): url is string => Boolean(url));
});

const signatureImageUrl = computed(() =>
  resolveStorageUrl(shipment.value?.proof_of_delivery?.signature_url)
);
</script>

<template>
  <div class="space-y-6">
    <!-- Top Back Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          class="border-[#E2E8F0] bg-white text-xs"
          @click="router.push('/shipments')"
        >
          <ArrowLeft class="mr-1.5 h-3.5 w-3.5" />
          Kembali
        </Button>
        <div v-if="shipment">
          <div class="flex items-center gap-2.5">
            <h1 class="font-mono text-xl font-bold text-[#0F172A] tabular-nums">
              {{ shipment.awb_number }}
            </h1>
            <StatusBadge :status="shipment.status" />
          </div>
          <p class="text-xs text-[#64748B]">
            Dibuat pada {{ formatDateTime(shipment.created_at) }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="space-y-4">
      <Skeleton class="h-44 w-full rounded-xl" />
      <Skeleton class="h-64 w-full rounded-xl" />
    </div>

    <template v-else-if="shipment">
      <!-- Shipment Overview Grid -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- Pengirim & Penerima -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-2">
          <h2 class="text-sm font-bold uppercase tracking-wider text-[#64748B]">
            Informasi Pengirim & Penerima
          </h2>

          <div class="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div class="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p class="text-[11px] font-semibold uppercase text-[#64748B]">
                Pengirim (Origin)
              </p>
              <p class="mt-1.5 text-sm font-bold text-[#0F172A]">
                {{ shipment.sender_name }}
              </p>
              <p class="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                <Phone class="h-3.5 w-3.5" />
                {{ shipment.sender_phone }}
              </p>
              <p class="mt-2 flex items-start gap-1.5 text-xs text-[#0F172A]">
                <MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                <span>{{ shipment.origin_address }}</span>
              </p>
            </div>

            <div class="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p class="text-[11px] font-semibold uppercase text-[#64748B]">
                Penerima (Destination)
              </p>
              <p class="mt-1.5 text-sm font-bold text-[#0F172A]">
                {{ shipment.recipient_name }}
              </p>
              <p class="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                <Phone class="h-3.5 w-3.5" />
                {{ shipment.recipient_phone }}
              </p>
              <p class="mt-2 flex items-start gap-1.5 text-xs text-[#0F172A]">
                <MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                <span>{{ shipment.destination_address }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- Layanan & Kurir -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 class="text-sm font-bold uppercase tracking-wider text-[#64748B]">
            Detail Layanan & Kurir
          </h2>

          <div class="mt-4 space-y-3.5 text-xs">
            <div class="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span class="flex items-center gap-1.5 text-[#64748B]">
                <Package class="h-3.5 w-3.5" />
                Jenis Layanan
              </span>
              <span class="font-semibold text-[#0F172A]">
                {{ shipment.service_label || shipment.service_type }}
              </span>
            </div>

            <div class="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span class="text-[#64748B]">Berat Paket</span>
              <span class="font-semibold text-[#0F172A] tabular-nums">
                {{ shipment.weight_kg }} kg
              </span>
            </div>

            <div class="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span class="flex items-center gap-1.5 text-[#64748B]">
                <Truck class="h-3.5 w-3.5" />
                Kurir Bertugas
              </span>
              <span v-if="shipment.courier" class="font-semibold text-[#0F172A]">
                {{ shipment.courier.name }}
              </span>
              <span v-else class="font-medium text-amber-600">
                Belum Ditugaskan
              </span>
            </div>

            <div v-if="shipment.manifests && shipment.manifests.length > 0">
              <span class="text-[#64748B]">Manifest Terkait:</span>
              <div class="mt-1.5 flex flex-wrap gap-1.5">
                <button
                  v-for="mnf in shipment.manifests"
                  :key="mnf.id"
                  type="button"
                  class="rounded bg-[#173B63]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#173B63] hover:bg-[#173B63]/20"
                  @click="router.push(`/manifests/${mnf.id}`)"
                >
                  {{ mnf.manifest_number }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Proof of Delivery (POD) Section -->
      <div
        v-if="shipment.proof_of_delivery"
        class="rounded-xl border border-emerald-200 bg-white p-6"
      >
        <div class="flex items-center gap-2.5">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"
          >
            <CheckCircle2 class="h-4 w-4" />
          </div>
          <div>
            <h2 class="text-base font-bold text-[#0F172A]">
              Proof of Delivery (Bukti Serah Terima)
            </h2>
            <p class="text-xs text-[#64748B]">
              Diselesaikan pada
              {{ formatDateTime(shipment.proof_of_delivery.delivered_at) }}
            </p>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Penerima & GPS -->
          <div class="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs">
            <div>
              <p class="text-[#64748B]">Diterima Oleh</p>
              <p class="mt-0.5 flex items-center gap-1.5 font-bold text-[#0F172A]">
                <User class="h-3.5 w-3.5 text-[#173B63]" />
                {{ shipment.proof_of_delivery.recipient_name }}
                <span
                  v-if="shipment.proof_of_delivery.recipient_relation"
                  class="font-normal text-[#64748B]"
                >
                  ({{ shipment.proof_of_delivery.recipient_relation }})
                </span>
              </p>
            </div>

            <div v-if="shipment.proof_of_delivery.notes">
              <p class="text-[#64748B]">Catatan Kurir</p>
              <p class="mt-0.5 text-[#0F172A]">
                {{ shipment.proof_of_delivery.notes }}
              </p>
            </div>

            <div
              v-if="
                shipment.proof_of_delivery.latitude &&
                shipment.proof_of_delivery.longitude
              "
            >
              <p class="text-[#64748B]">Koordinat GPS Serah Terima</p>
              <p class="mt-0.5 font-mono text-[11px] text-[#0F172A] tabular-nums">
                {{ shipment.proof_of_delivery.latitude }},
                {{ shipment.proof_of_delivery.longitude }}
              </p>
            </div>
          </div>

          <!-- Galeri Multi-Foto POD -->
          <div class="space-y-2">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <Camera class="h-3.5 w-3.5 text-[#173B63]" />
              Foto Bukti Pengantaran ({{ podPhotos.length }})
            </p>
            <div v-if="podPhotos.length > 0" class="grid grid-cols-2 gap-2.5">
              <a
                v-for="(photoUrl, idx) in podPhotos"
                :key="idx"
                :href="photoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="group relative block overflow-hidden rounded-lg border border-[#E2E8F0] bg-slate-100"
              >
                <img
                  :src="photoUrl"
                  :alt="`Foto POD ${idx + 1}`"
                  class="h-32 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              </a>
            </div>
            <p v-else class="text-xs text-[#64748B]">
              Tidak ada foto lampiran.
            </p>
          </div>

          <!-- Tanda Tangan Digital -->
          <div class="space-y-2">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <FileSignature class="h-3.5 w-3.5 text-[#173B63]" />
              Tanda Tangan Penerima
            </p>
            <div
              v-if="signatureImageUrl"
              class="flex h-32 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
            >
              <img
                :src="signatureImageUrl"
                alt="Tanda Tangan Penerima"
                class="max-h-full max-w-full object-contain"
              />
            </div>
            <p v-else class="text-xs text-[#64748B]">
              Tanda tangan tidak tersedia.
            </p>
          </div>
        </div>
      </div>

      <!-- Tracking Timeline -->
      <div class="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 class="text-base font-bold text-[#0F172A]">
          Riwayat Perjalanan (Tracking Timeline)
        </h2>

        <div
          v-if="!shipment.tracking_logs || shipment.tracking_logs.length === 0"
          class="mt-4 text-xs text-[#64748B]"
        >
          Belum ada riwayat perjalanan tercatat.
        </div>

        <div v-else class="mt-5 space-y-4">
          <div
            v-for="log in shipment.tracking_logs"
            :key="log.id"
            class="relative border-l-2 border-[#E2E8F0] pl-5"
          >
            <span
              class="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-[#173B63]"
            />
            <div class="flex flex-wrap items-center gap-2.5">
              <StatusBadge :status="log.status" />
              <span class="flex items-center gap-1 text-xs text-[#64748B] tabular-nums">
                <Clock class="h-3 w-3" />
                {{ formatDateTime(log.created_at) }}
              </span>
            </div>
            <p class="mt-1.5 text-xs font-medium text-[#0F172A]">
              {{ log.description || `Status diperbarui ke ${log.status}` }}
            </p>
            <p class="mt-0.5 text-[11px] text-[#64748B]">
              Lokasi: {{ log.location || "-" }}
              <span v-if="log.updater"> &bull; Oleh: {{ log.updater.name }}</span>
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>