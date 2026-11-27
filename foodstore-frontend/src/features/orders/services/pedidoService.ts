import { api } from "@/shared/api/api";
import { handleApiError } from "@/shared/api/handleApiError";
import type {
  EstadoPedido,
  Pedido,
  PedidoCreate,
  PedidoFiltros,
  PedidosPaginados,
  ResumenPedidos,
} from "../types/pedido.types";

export const pedidoService = {
  crear: async (payload: PedidoCreate): Promise<Pedido> => {
    try {
      const { data } = await api.post<Pedido>("/pedidos", payload);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  listar: async (filtros: PedidoFiltros = {}): Promise<PedidosPaginados> => {
    try {
      const params: Record<string, string | number> = {};
      if (filtros.skip !== undefined) params.skip = filtros.skip;
      if (filtros.limit !== undefined) params.limit = filtros.limit;
      if (filtros.estado) params.estado = filtros.estado;

      const { data } = await api.get<PedidosPaginados>("/pedidos", { params });
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  obtenerPorId: async (id: number): Promise<Pedido> => {
    try {
      const { data } = await api.get<Pedido>(`/pedidos/${id}`);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  cambiarEstado: async (id: number, estado: EstadoPedido): Promise<Pedido> => {
    try {
      const { data } = await api.patch<Pedido>(`/pedidos/${id}/estado`, {
        estado,
      });
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  cancelarPropio: async (id: number): Promise<Pedido> => {
    try {
      const { data } = await api.patch<Pedido>(`/pedidos/${id}/cancelar`);
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  obtenerResumen: async (): Promise<ResumenPedidos> => {
    try {
      const { data } = await api.get<ResumenPedidos>("/pedidos/resumen");
      return data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
