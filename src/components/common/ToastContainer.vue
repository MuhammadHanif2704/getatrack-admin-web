<script setup lang="ts">
import { CheckCircle2, AlertCircle, Info, X } from "lucide-vue-next";
import { useToast } from "@/composables/useToast";

const { toasts, dismissToast } = useToast();
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5"
  >
    <div
      v-for="item in toasts"
      :key="item.id"
      :class="[
        'pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-md transition-all',
        item.variant === 'success'
          ? 'border-emerald-200'
          : item.variant === 'error'
            ? 'border-red-200'
            : 'border-[#E2E8F0]',
      ]"
    >
      <CheckCircle2
        v-if="item.variant === 'success'"
        class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
      />
      <AlertCircle
        v-else-if="item.variant === 'error'"
        class="mt-0.5 h-4 w-4 shrink-0 text-red-600"
      />
      <Info v-else class="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />

      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-[#0F172A]">{{ item.title }}</p>
        <p
          v-if="item.description"
          class="mt-0.5 text-xs leading-relaxed text-[#64748B]"
        >
          {{ item.description }}
        </p>
      </div>

      <button
        type="button"
        class="rounded p-0.5 text-[#94A3B8] hover:text-[#0F172A]"
        @click="dismissToast(item.id)"
      >
        <X class="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
</template>