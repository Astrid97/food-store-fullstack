import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { handleApiError } from "@/shared/api/handleApiError";
import { authService } from "../services/authService";
import type { Role, UsuarioAuth } from "../types/auth.types";

export type AuthStatus = "checking" | "authenticated" | "unauthenticated";

interface AuthState {
  user: UsuarioAuth | null;
  status: AuthStatus;
  isSubmitting: boolean;
  error: string | null;
  checkAuth: () => Promise<void>;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      status: "checking",
      isSubmitting: false,
      error: null,

      checkAuth: async () => {
        try {
          const user = await authService.getMe();
          set({ user, status: "authenticated" });
        } catch {
          set({ user: null, status: "unauthenticated" });
        }
      },

      login: async (username, password) => {
        set({ isSubmitting: true, error: null });
        try {
          await authService.login(username, password);
          const user = await authService.getMe();
          set({ user, status: "authenticated", error: null });
          return true;
        } catch (error) {
          set({
            user: null,
            status: "unauthenticated",
            error: handleApiError(error),
          });
          return false;
        } finally {
          set({ isSubmitting: false });
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } finally {
          set({ user: null, status: "unauthenticated", error: null });
        }
      },

      hasRole: (...roles) => {
        const { user } = get();
        return user !== null && roles.includes(user.role);
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => sessionStorage),
      // Persiste solo el perfil del usuario; nunca el token ni estados transitorios
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
