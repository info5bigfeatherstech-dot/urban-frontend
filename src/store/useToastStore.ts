import { toast as sonnerToast } from "sonner";

export const toast = {
  success: (title: string, description?: string) =>
    sonnerToast.success(title, description ? { description } : undefined),
  error: (title: string, description?: string) =>
    sonnerToast.error(title, description ? { description } : undefined),
  info: (title: string, description?: string) =>
    sonnerToast.info(title, description ? { description } : undefined),
};
