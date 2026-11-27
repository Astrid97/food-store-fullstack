import type { AxiosError } from "axios";
import { useAuthStore } from "@/features/auth";
import { useNotificationStore } from "@/store/notificationStore";
import { api } from "./api";

// Interceptor de request: agrega cabecera común de idioma.
// No inyecta tokens porque la sesión viaja en cookie HttpOnly (withCredentials: true).
api.interceptors.request.use((config) => {
  config.headers["Accept-Language"] = "es";
  return config;
});

// Interceptor de response: maneja 401 (sesión expirada), 400 (cuenta desactivada) y 403 (sin permisos)
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? "";
    const detail = (error.response?.data as { detail?: unknown } | undefined)
      ?.detail;

    if (status === 401) {
      const isAuthCheckOrLogin =
        requestUrl.includes("/auth/token") || requestUrl.includes("/auth/me");

      if (!isAuthCheckOrLogin) {
        useAuthStore.setState({ user: null, status: "unauthenticated" });
        useNotificationStore
          .getState()
          .showNotification(
            "Tu sesión expiró. Iniciá sesión nuevamente.",
            "error",
          );
      }
    }

    if (
      status === 400 &&
      detail === "Cuenta de usuario desactivada" &&
      !requestUrl.includes("/auth/token")
    ) {
      useAuthStore.setState({ user: null, status: "unauthenticated" });
      useNotificationStore
        .getState()
        .showNotification("Tu cuenta de usuario fue desactivada.", "error");
    }

    if (status === 403) {
      useNotificationStore
        .getState()
        .showNotification(
          "Acceso denegado: no tenés permisos para realizar esta acción.",
          "error",
        );
    }

    return Promise.reject(error);
  },
);
