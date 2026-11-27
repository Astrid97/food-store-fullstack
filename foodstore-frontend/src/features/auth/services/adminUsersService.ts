import { api } from "@/shared/api/api";
import { handleApiError } from "@/shared/api/handleApiError";
import type { UsuarioAuth } from "../types/auth.types";

export const adminUsersService = {
  listarUsuarios: async (): Promise<UsuarioAuth[]> => {
    try {
      const { data } = await api.get<UsuarioAuth[]>("/admin/usuarios");
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  activarUsuario: async (id: number): Promise<UsuarioAuth> => {
    try {
      const { data } = await api.post<UsuarioAuth>(
        `/admin/usuarios/${id}/activar`,
      );
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  desactivarUsuario: async (id: number): Promise<UsuarioAuth> => {
    try {
      const { data } = await api.post<UsuarioAuth>(
        `/admin/usuarios/${id}/desactivar`,
      );
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
