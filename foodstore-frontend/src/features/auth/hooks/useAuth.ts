import { useCallback, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { handleApiError } from "@/shared/api/handleApiError";
import { useNotificationStore } from "@/store/notificationStore";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import type { RegisterPayload } from "../types/auth.types";

export function useAuth() {
  const {
    user,
    status,
    isSubmitting,
    error,
    checkAuth,
    login: storeLogin,
    logout: storeLogout,
    hasRole,
    clearError,
  } = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      status: state.status,
      isSubmitting: state.isSubmitting,
      error: state.error,
      checkAuth: state.checkAuth,
      login: state.login,
      logout: state.logout,
      hasRole: state.hasRole,
      clearError: state.clearError,
    })),
  );

  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );
  const [registerError, setRegisterError] = useState<string | null>(null);

  const login = useCallback(
    async (username: string, password: string): Promise<boolean> => {
      const ok = await storeLogin(username, password);
      if (ok) {
        const loggedUser = useAuthStore.getState().user;
        showNotification(
          loggedUser
            ? `¡Bienvenido, ${loggedUser.full_name}!`
            : "Sesión iniciada correctamente.",
          "success",
        );
      }
      return ok;
    },
    [storeLogin, showNotification],
  );

  const logout = useCallback(async (): Promise<void> => {
    await storeLogout();
    showNotification("Sesión cerrada correctamente.", "info");
  }, [storeLogout, showNotification]);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<boolean> => {
      setRegisterError(null);
      try {
        await authService.register(payload);
        showNotification(
          "Cuenta creada correctamente. Ya podés iniciar sesión.",
          "success",
        );
        return true;
      } catch (err) {
        setRegisterError(handleApiError(err));
        return false;
      }
    },
    [showNotification],
  );

  const clearRegisterError = useCallback(() => setRegisterError(null), []);

  const isAuthenticated = status === "authenticated";
  const isAdmin = hasRole("admin");

  return {
    user,
    status,
    isAuthenticated,
    isAdmin,
    isSubmitting,
    error,
    registerError,
    checkAuth,
    login,
    logout,
    register,
    hasRole,
    clearError,
    clearRegisterError,
  };
}
