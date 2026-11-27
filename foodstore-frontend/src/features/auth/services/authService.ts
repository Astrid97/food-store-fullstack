import { api } from "@/shared/api/api";
import type {
  AuthMessageResponse,
  RegisterPayload,
  UsuarioAuth,
} from "../types/auth.types";

export const authService = {
  login: async (
    username: string,
    password: string,
  ): Promise<AuthMessageResponse> => {
    const body = new URLSearchParams({ username, password });
    const { data } = await api.post<AuthMessageResponse>("/auth/token", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    return data;
  },

  register: async (payload: RegisterPayload): Promise<UsuarioAuth> => {
    const { data } = await api.post<UsuarioAuth>("/auth/register", payload);
    return data;
  },

  getMe: async (): Promise<UsuarioAuth> => {
    const { data } = await api.get<UsuarioAuth>("/auth/me");
    return data;
  },

  logout: async (): Promise<AuthMessageResponse> => {
    const { data } = await api.post<AuthMessageResponse>("/auth/logout");
    return data;
  },
};
