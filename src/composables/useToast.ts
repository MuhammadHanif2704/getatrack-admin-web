import { ref } from "vue";

export type ToastVariant = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

const toasts = ref<ToastMessage[]>([]);
let nextId = 1;

export function useToast() {
  function pushToast(
    title: string,
    description?: string,
    variant: ToastVariant = "info"
  ) {
    const id = nextId++;
    toasts.value.push({ id, title, description, variant });
    window.setTimeout(() => {
      dismissToast(id);
    }, 4000);
  }

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter((item) => item.id !== id);
  }

  return {
    toasts,
    toastSuccess: (title: string, description?: string) =>
      pushToast(title, description, "success"),
    toastError: (title: string, description?: string) =>
      pushToast(title, description, "error"),
    toastInfo: (title: string, description?: string) =>
      pushToast(title, description, "info"),
    dismissToast,
  };
}