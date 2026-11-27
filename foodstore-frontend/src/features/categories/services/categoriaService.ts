import { api } from "@/shared/api/api";
import { handleApiError } from "@/shared/api/handleApiError";
import type { Categoria, CategoriaFormData } from "../types/categoria.types";

export const categoriaService = {
  getAll: async (): Promise<Categoria[]> => {
    try {
      const { data } = await api.get<Categoria[]>("/categorias");
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  create: async (payload: CategoriaFormData): Promise<Categoria> => {
    try {
      const { data } = await api.post<Categoria>("/categorias", payload);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  update: async (
    id: number,
    payload: Partial<CategoriaFormData>,
  ): Promise<Categoria> => {
    try {
      const { data } = await api.put<Categoria>(`/categorias/${id}`, payload);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  remove: async (id: number): Promise<void> => {
    try {
      await api.delete(`/categorias/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
