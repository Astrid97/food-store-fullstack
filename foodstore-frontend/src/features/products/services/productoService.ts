import { api } from "@/shared/api/api";
import { handleApiError } from "@/shared/api/handleApiError";
import type {
  Producto,
  ProductoFiltros,
  ProductoPayload,
  ProductosPaginados,
  ProductoStockPayload,
} from "../types/producto.types";

export const productoService = {
  getPaginated: async (
    filtros: ProductoFiltros = {},
  ): Promise<ProductosPaginados> => {
    try {
      const params: Record<string, string | number | boolean> = {};
      if (filtros.skip !== undefined) params.skip = filtros.skip;
      if (filtros.limit !== undefined) params.limit = filtros.limit;
      if (filtros.search && filtros.search.trim()) {
        params.search = filtros.search.trim();
      }
      if (filtros.categoria_id !== undefined) {
        params.categoria_id = filtros.categoria_id;
      }
      if (filtros.disponible !== undefined) {
        params.disponible = filtros.disponible;
      }

      const { data } = await api.get<ProductosPaginados>("/productos", {
        params,
      });
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  getById: async (id: number): Promise<Producto> => {
    try {
      const { data } = await api.get<Producto>(`/productos/${id}`);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  create: async (payload: ProductoPayload): Promise<Producto> => {
    try {
      const { data } = await api.post<Producto>("/productos", payload);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  update: async (
    id: number,
    payload: Partial<ProductoPayload>,
  ): Promise<Producto> => {
    try {
      const { data } = await api.put<Producto>(`/productos/${id}`, payload);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  updateStock: async (
    id: number,
    payload: ProductoStockPayload,
  ): Promise<Producto> => {
    try {
      const { data } = await api.patch<Producto>(
        `/productos/${id}/stock`,
        payload,
      );
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  remove: async (id: number): Promise<void> => {
    try {
      await api.delete(`/productos/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
