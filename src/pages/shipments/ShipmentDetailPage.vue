<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileSignature,
  Image as ImageIcon,
  MapPin,
  Package,
  Pencil,
  Phone,
  Truck,
  User,
} from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ShipmentFormDialog from "@/components/shipments/ShipmentFormDialog.vue";
import {
  fetchShipmentDetail,
  updateShipment,
} from "@/services/shipments/shipmentService";
import { extractApiError } from "@/services/api/client";
import { useToast } from "@/composables/useToast";
import type { CreateShipmentPayload } from "@/types/operational";
import { formatDateTime } from "@/utils/formatters";

const route = useRoute();
const router = useRouter();
const queryClient = useQueryClient();
const { toastSuccess, toastError } = useToast();

const shipmentId = computed(() => Number(route.params.id));
const isEditOpen = ref(false);

const apiBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  "https://getatrack-backend-zbri.vercel.app/api";
const backendOrigin = apiBaseUrl.replace(/\/api\/?$/, "");

function resolveMediaUrl(raw?: unknown): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("data:")) {
    return trimmed;
  }

  const storageIdx = trimmed.indexOf("/storage/");
  if (storageIdx !== -1) {
    return `${backendOrigin}${trimmed.slice(storageIdx)}`;
  }

  if (trimmed.startsWith("storage/")) {
    return `${backendOrigin}/${trimmed}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `${backendOrigin}/storage/${trimmed.replace(/^\/+/, "")}`;
}

const { data: shipment, isLoading } = useQuery({
  queryKey: ["admin-shipment-detail", shipmentId],
  queryFn: () => fetchShipmentDetail(shipmentId.value),
  enabled: computed(() => Boolean(shipmentId.value)),
});

const updateMutation = useMutation({
  mutationFn: (payload: CreateShipmentPayload) =>
    updateShipment(shipmentId.value, payload),
  onSuccess: () => {
    toastSuccess("Data shipment berhasil diperbarui");
    isEditOpen.value = false;
    queryClient.invalidateQueries({
      queryKey: ["admin-shipment-detail", shipmentId.value],
    });
    queryClient.invalidateQueries({ queryKey: ["admin-shipments"] });
  },
  onError: (err) => {
    toastError("Gagal memperbarui shipment", extractApiError(err));
  },
});

const podPhotos = computed(() => {
  const pod = shipment.value?.proof_of_delivery;
  if (!pod) return [];

  const rawList: unknown[] = [];

  // Helper: extract URL(s) from any value shape
  function collectUrls(value: unknown) {
    if (!value) return;
    if (typeof value === "string" && value.trim()) {
      rawList.push(value.trim());
    } else if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === "string" && item.trim()) {
          rawList.push(item.trim());
        } else if (item && typeof item === "object") {
          const obj = item as Record<string, unknown>;
          const candidate =
            obj.url ||
            obj.photo_url ||
            obj.file_url ||
            obj.image_url ||
            obj.photo_path ||
            obj.file_path ||
            obj.path ||
            obj.image ||
            Object.values(obj).find(
              (v) =>
                typeof v === "string" &&
                (v.includes("/") || /\.(jpe?g|png|webp|gif)$/i.test(v)),
            );
          if (candidate && typeof candidate === "string") {
            rawList.push(candidate);
          }
        }
      }
    }
  }

  // Try all possible field names the API might use
  const podAny = pod as unknown as Record<string, unknown>;
  collectUrls(podAny.photos);
  collectUrls(podAny.photo_urls);
  collectUrls(podAny.photo_url);
  collectUrls(podAny.photo_path);
  collectUrls(podAny.photo);
  collectUrls(podAny.images);
  collectUrls(podAny.image_urls);

  // Deduplicate
  const uniqueUrls = [...new Set(rawList as string[])];

  return uniqueUrls
    .map((u) => resolveMediaUrl(u))
    .filter((u): u is string => Boolean(u));
});

const signatureUrl = computed(() =>
  resolveMediaUrl(shipment.value?.proof_of_delivery?.signature_url),
);

const googleMapsUrl = computed(() => {
  const pod = shipment.value?.proof_of_delivery;
  if (!pod || pod.latitude == null || pod.longitude == null) return null;
  return `https://www.google.com/maps?q=${pod.latitude},${pod.longitude}`;
});

function normalizeStatus(val?: string) {
  return (val || "").toLowerCase().trim().replace(/\s+/g, "_");
}

function statusBadgeClass(val?: string) {
  switch (normalizeStatus(val)) {
    case "awb_created":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "picked_up":
      return "bg-red-100 text-red-700 border-red-200";
    case "manifested":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "received_at_destination":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "delivered":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function formatStatus(val?: string, label?: string) {
  if (label) return label;
  if (!val) return "-";
  const map: Record<string, string> = {
    awb_created: "AWB Created",
    picked_up: "Picked Up",
    manifested: "Manifested",
    received_at_destination: "Received at Destination",
    delivered: "Delivered",
  };
  return map[normalizeStatus(val)] || val;
}
</script>

<template>
  <div class="space-y-5">
    <!-- Top Bar -->
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div class="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          class="h-8 border-[#E2E8F0] text-xs"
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
            <span
              :class="[
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                statusBadgeClass(shipment.status),
              ]"
            >
              {{ formatStatus(shipment.status, shipment.status_label) }}
            </span>
          </div>
          <p class="mt-0.5 text-xs text-[#64748B]">
            Dibuat pada {{ formatDateTime(shipment.created_at) }}
          </p>
        </div>
      </div>

      <Button
        v-if="shipment && normalizeStatus(shipment.status) !== 'delivered'"
        variant="outline"
        size="sm"
        class="self-start border-[#E2E8F0] text-xs font-semibold text-[#0F172A] sm:self-auto"
        @click="isEditOpen = true"
      >
        <Pencil class="mr-1.5 h-3.5 w-3.5" />
        Edit Shipment
      </Button>
    </div>

    <div v-if="isLoading" class="space-y-4">
      <Skeleton class="h-44 w-full rounded-xl" />
      <Skeleton class="h-64 w-full rounded-xl" />
    </div>

    <template v-else-if="shipment">
      <!-- Informasi Paket, Pengirim, & Penerima -->
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <!-- Detail Paket & Layanan -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div class="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
            <Package class="h-4 w-4" />
            Detail Paket & Layanan
          </div>

          <dl class="space-y-2 text-xs">
            <div class="grid grid-cols-[125px_1fr] items-baseline gap-2 border-b border-slate-100 pb-2">
              <dt class="text-[#64748B]">Nama / Isi Paket</dt>
              <dd class="font-semibold text-[#0F172A]">
                {{ shipment.item_description || "-" }}
              </dd>
            </div>
            <div class="grid grid-cols-[125px_1fr] items-baseline gap-2 border-b border-slate-100 pb-2">
              <dt class="text-[#64748B]">Jenis Pengiriman</dt>
              <dd class="font-medium text-[#0F172A]">
                {{ shipment.shipment_type || "Paket Reguler" }}
              </dd>
            </div>
            <div class="grid grid-cols-[125px_1fr] items-baseline gap-2 border-b border-slate-100 pb-2">
              <dt class="text-[#64748B]">Jenis Layanan</dt>
              <dd class="font-semibold uppercase text-[#173B63]">
                {{ shipment.service_type_label || shipment.service_type }}
              </dd>
            </div>
            <div class="grid grid-cols-[125px_1fr] items-baseline gap-2 border-b border-slate-100 pb-2">
              <dt class="text-[#64748B]">Berat Paket</dt>
              <dd class="font-semibold text-[#0F172A] tabular-nums">
                {{ shipment.weight_kg }} kg
              </dd>
            </div>
            <div class="grid grid-cols-[125px_1fr] items-baseline gap-2">
              <dt class="text-[#64748B]">Kurir Bertugas</dt>
              <dd class="font-semibold text-[#0F172A]">
                <span v-if="shipment.courier">
                  {{ shipment.courier.name }}
                  <span v-if="shipment.courier.courier_code" class="text-[#64748B]">
                    ({{ shipment.courier.courier_code }})
                  </span>
                </span>
                <span v-else class="italic text-[#94A3B8]">Belum ditugaskan</span>
              </dd>
            </div>
          </dl>
        </div>

        <!-- Data Pengirim -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div class="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
            <User class="h-4 w-4" />
            Pengirim (Origin)
          </div>

          <div class="space-y-2 text-xs">
            <p class="text-sm font-bold text-[#0F172A]">
              {{ shipment.sender_name }}
            </p>
            <p class="flex items-center gap-1.5 text-[#64748B] tabular-nums">
              <Phone class="h-3.5 w-3.5" />
              {{ shipment.sender_phone }}
            </p>
            <p class="flex items-start gap-1.5 pt-1 leading-relaxed text-[#0F172A]">
              <MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
              <span>{{ shipment.origin_address }}</span>
            </p>
          </div>
        </div>

        <!-- Data Penerima -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div class="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
            <Truck class="h-4 w-4" />
            Penerima (Destination)
          </div>

          <div class="space-y-2 text-xs">
            <p class="text-sm font-bold text-[#0F172A]">
              {{ shipment.recipient_name }}
            </p>
            <p class="flex items-center gap-1.5 text-[#64748B] tabular-nums">
              <Phone class="h-3.5 w-3.5" />
              {{ shipment.recipient_phone }}
            </p>
            <p class="flex items-start gap-1.5 pt-1 leading-relaxed text-[#0F172A]">
              <MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
              <span>{{ shipment.destination_address }}</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Audit Proof of Delivery (POD) -->
      <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div class="mb-4 flex items-center justify-between">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
            <CheckCircle2 class="h-4 w-4" />
            Audit Proof of Delivery (POD)
          </div>
          <span
            v-if="shipment.proof_of_delivery"
            class="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
          >
            Terverifikasi Delivered
          </span>
        </div>

        <div
          v-if="!shipment.proof_of_delivery"
          class="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] py-8 text-center text-xs text-[#64748B]"
        >
          Belum ada bukti serah terima (POD). Bukti foto, tanda tangan, dan GPS akan muncul otomatis setelah kurir menyelesaikan pengantaran.
        </div>

        <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <!-- Kolom 1: Info Penerima & GPS -->
          <div class="space-y-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
            <div>
              <p class="text-[#64748B]">Diterima Oleh</p>
              <p class="text-sm font-bold text-[#0F172A]">
                {{ shipment.proof_of_delivery.recipient_name }}
              </p>
            </div>

            <div v-if="shipment.proof_of_delivery.recipient_relation">
              <p class="text-[#64748B]">Hubungan / Status Penerima</p>
              <p class="font-medium text-[#0F172A]">
                {{ shipment.proof_of_delivery.recipient_relation }}
              </p>
            </div>

            <div v-if="shipment.proof_of_delivery.notes">
              <p class="text-[#64748B]">Catatan Kurir</p>
              <p class="font-medium text-[#0F172A]">
                {{ shipment.proof_of_delivery.notes }}
              </p>
            </div>

            <div>
              <p class="text-[#64748B]">Waktu Serah Terima</p>
              <p class="font-medium text-[#0F172A] tabular-nums">
                {{
                  formatDateTime(
                    shipment.proof_of_delivery.delivered_at ||
                      shipment.proof_of_delivery.created_at ||
                      shipment.updated_at ||
                      shipment.created_at,
                  )
                }}
              </p>
            </div>

            <div
              v-if="
                shipment.proof_of_delivery.latitude != null &&
                shipment.proof_of_delivery.longitude != null
              "
              class="border-t border-[#E2E8F0] pt-2"
            >
              <p class="text-[#64748B]">Koordinat GPS Pengantaran</p>
              <p class="font-mono font-semibold text-[#0F172A] tabular-nums">
                {{ shipment.proof_of_delivery.latitude }},
                {{ shipment.proof_of_delivery.longitude }}
              </p>
              <a
                v-if="googleMapsUrl"
                :href="googleMapsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                <ExternalLink class="h-3 w-3" />
                Buka Titik di Google Maps
              </a>
            </div>
          </div>

          <!-- Kolom 2: Galeri Foto POD -->
          <div class="space-y-2">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <ImageIcon class="h-3.5 w-3.5 text-[#64748B]" />
              Foto Bukti Pengiriman ({{ podPhotos.length }})
            </p>
            <div
              v-if="podPhotos.length > 0"
              :class="[
                'grid gap-2.5',
                podPhotos.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
              ]"
            >
              <a
                v-for="(url, idx) in podPhotos"
                :key="idx"
                :href="url"
                target="_blank"
                rel="noopener noreferrer"
                class="group overflow-hidden rounded-lg border border-[#E2E8F0] bg-slate-50"
              >
                <img
                  :src="url"
                  :alt="`Foto POD ${idx + 1}`"
                  class="h-44 w-full object-cover transition-transform group-hover:scale-105"
                />
              </a>
            </div>
            <div
              v-else
              class="flex h-44 items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs italic text-[#94A3B8]"
            >
              Tidak ada foto terlampir
            </div>
          </div>

          <!-- Kolom 3: Tanda Tangan Digital -->
          <div class="space-y-2">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <FileSignature class="h-3.5 w-3.5 text-[#64748B]" />
              Tanda Tangan Penerima
            </p>
            <div
              v-if="signatureUrl"
              class="flex h-44 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white p-2"
            >
              <img
                :src="signatureUrl"
                alt="Tanda Tangan Penerima"
                class="max-h-full max-w-full object-contain"
              />
            </div>
            <div
              v-else
              class="flex h-44 items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs italic text-[#94A3B8]"
            >
              Tidak ada tanda tangan
            </div>
          </div>
        </div>
      </div>

      <!-- Riwayat Tracking & Manifest -->
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <!-- Timeline Tracking -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
          <h2 class="mb-4 text-xs font-bold uppercase tracking-wider text-[#173B63]">
            Riwayat Pergerakan Paket (Tracking Logs)
          </h2>

          <div
            v-if="!shipment.tracking_logs || shipment.tracking_logs.length === 0"
            class="text-xs text-[#64748B]"
          >
            Belum ada log aktivitas.
          </div>

          <ol v-else class="relative ml-2 space-y-4 border-l-2 border-[#E2E8F0] pl-5">
            <li
              v-for="(log, idx) in shipment.tracking_logs"
              :key="log.id"
              class="relative"
            >
              <span
                :class="[
                  'absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white',
                  idx === 0 ? 'bg-[#173B63]' : 'bg-[#94A3B8]',
                ]"
              />
              <div class="flex flex-wrap items-center justify-between gap-1">
                <span class="text-xs font-bold text-[#0F172A]">
                  {{ formatStatus(log.status, log.status_label) }}
                </span>
                <span class="text-[11px] text-[#64748B] tabular-nums">
                  {{ formatDateTime(log.created_at) }}
                </span>
              </div>
              <p class="mt-0.5 text-xs text-[#334155]">
                {{ log.description }}
              </p>
              <p class="mt-0.5 text-[11px] text-[#64748B]">
                <span v-if="log.location">Lokasi: {{ log.location }}</span>
                <span v-if="log.updater"> • Oleh: {{ log.updater.name }}</span>
              </p>
            </li>
          </ol>
        </div>

        <!-- Manifest Terkait -->
        <div class="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div class="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173B63]">
            <ClipboardList class="h-4 w-4" />
            Manifest Terkait
          </div>

          <div
            v-if="!shipment.manifests || shipment.manifests.length === 0"
            class="text-xs text-[#64748B]"
          >
            Resi ini belum dimasukkan ke dalam manifest manapun.
          </div>

          <div v-else class="space-y-2.5">
            <div
              v-for="mnf in shipment.manifests"
              :key="mnf.id"
              class="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
            >
              <button
                type="button"
                class="font-mono font-bold text-[#173B63] hover:underline"
                @click="router.push(`/manifests/${mnf.id}`)"
              >
                {{ mnf.manifest_number }}
              </button>
              <p class="mt-1 text-[#0F172A]">
                {{ mnf.origin_hub }} &rarr; {{ mnf.destination_hub }}
              </p>
              <p class="mt-0.5 text-[11px] text-[#64748B]">
                Status: <span class="font-semibold uppercase">{{ mnf.status }}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Edit Modal -->
    <ShipmentFormDialog
      v-model:open="isEditOpen"
      :initial-data="shipment || null"
      :submitting="updateMutation.isPending.value"
      @submit="(payload) => updateMutation.mutate(payload)"
    />
  </div>
</template> 