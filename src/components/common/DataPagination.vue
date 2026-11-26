<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/operational";

defineProps<{
  meta?: PaginationMeta;
}>();

const emit = defineEmits<{
  (e: "page-change", page: number): void;
}>();
</script>

<template>
  <div
    v-if="meta && meta.total > 0"
    class="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] px-6 py-3.5 sm:flex-row"
  >
    <p class="text-xs text-[#64748B] tabular-nums">
      Menampilkan halaman
      <span class="font-semibold text-[#0F172A]">{{ meta.current_page }}</span>
      dari
      <span class="font-semibold text-[#0F172A]">{{ meta.last_page }}</span>
      (Total
      <span class="font-semibold text-[#0F172A]">{{ meta.total }}</span> data)
    </p>

    <div class="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        :disabled="meta.current_page <= 1"
        class="h-8 border-[#E2E8F0] bg-white px-2.5 text-xs"
        @click="emit('page-change', meta.current_page - 1)"
      >
        <ChevronLeft class="mr-1 h-3.5 w-3.5" />
        Sebelumnya
      </Button>
      <Button
        variant="outline"
        size="sm"
        :disabled="meta.current_page >= meta.last_page"
        class="h-8 border-[#E2E8F0] bg-white px-2.5 text-xs"
        @click="emit('page-change', meta.current_page + 1)"
      >
        Berikutnya
        <ChevronRight class="ml-1 h-3.5 w-3.5" />
      </Button>
    </div>
  </div>
</template>