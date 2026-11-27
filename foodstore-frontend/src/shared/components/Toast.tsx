import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  useNotificationStore,
  type NotificationType,
} from "@/store/notificationStore";

const typeClasses: Record<NotificationType, string> = {
  success: "bg-emerald-700 text-white border-emerald-500",
  error: "bg-red-700 text-white border-red-500",
  info: "bg-stone-800 text-white border-stone-600",
};

export function Toast() {
  const { id, message, type, show, hideNotification } = useNotificationStore(
    useShallow((state) => ({
      id: state.id,
      message: state.message,
      type: state.type,
      show: state.show,
      hideNotification: state.hideNotification,
    })),
  );

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(hideNotification, 3000);
    return () => clearTimeout(timer);
  }, [id, show, hideNotification]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg transition-all ${typeClasses[type]}`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={hideNotification}
        aria-label="Cerrar notificación"
        className="opacity-80 hover:opacity-100 font-bold cursor-pointer"
      >
        ✕
      </button>
    </div>
  );
}

export default Toast;
