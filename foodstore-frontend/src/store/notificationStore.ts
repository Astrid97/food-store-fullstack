import { create } from "zustand";

export type NotificationType = "success" | "error" | "info";

interface NotificationStore {
  id: number;
  message: string;
  type: NotificationType;
  show: boolean;
  showNotification: (message: string, type?: NotificationType) => void;
  hideNotification: () => void;
}

export const useNotificationStore = create<NotificationStore>()((set) => ({
  id: 0,
  message: "",
  type: "info",
  show: false,
  showNotification: (message, type = "info") =>
    set((state) => ({
      id: state.id + 1,
      message,
      type,
      show: true,
    })),
  hideNotification: () =>
    set({
      message: "",
      show: false,
    }),
}));
