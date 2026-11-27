import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotificationStore } from "@/store/notificationStore";
import { pedidoService } from "../services/pedidoService";
import type {
  EstadoPedido,
  PedidoCreate,
  PedidoFiltros,
  PedidosPaginados,
  ResumenPedidos,
} from "../types/pedido.types";

const PEDIDOS_QUERY_KEY = ["pedidos"] as const;
const PRODUCTOS_QUERY_KEY = ["productos"] as const;

export function usePedidos(filtros: PedidoFiltros = {}) {
  return useQuery<PedidosPaginados>({
    queryKey: ["pedidos", "list", filtros],
    queryFn: () => pedidoService.listar(filtros),
  });
}

export function useResumenPedidos() {
  return useQuery<ResumenPedidos>({
    queryKey: ["pedidos", "resumen"],
    queryFn: pedidoService.obtenerResumen,
  });
}

export function useCrearPedido() {
  const queryClient = useQueryClient();
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  return useMutation({
    mutationFn: (payload: PedidoCreate) => pedidoService.crear(payload),
    onSuccess: (pedido) => {
      queryClient.invalidateQueries({ queryKey: PEDIDOS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification(
        `¡Pedido #${pedido.id} confirmado con éxito!`,
        "success",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "No se pudo confirmar el pedido.",
        "error",
      );
    },
  });
}

export function useCancelarPedido() {
  const queryClient = useQueryClient();
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  return useMutation({
    mutationFn: (id: number) => pedidoService.cancelarPropio(id),
    onSuccess: (pedido) => {
      queryClient.invalidateQueries({ queryKey: PEDIDOS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification(
        `Pedido #${pedido.id} cancelado. Se restituyó el stock.`,
        "info",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "No se pudo cancelar el pedido.",
        "error",
      );
    },
  });
}

export function useCambiarEstadoPedido() {
  const queryClient = useQueryClient();
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: EstadoPedido }) =>
      pedidoService.cambiarEstado(id, estado),
    onSuccess: (pedido) => {
      queryClient.invalidateQueries({ queryKey: PEDIDOS_QUERY_KEY });
      if (pedido.estado === "CANCELADO") {
        queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      }
      showNotification(
        `Pedido #${pedido.id} actualizado a ${pedido.estado}.`,
        "success",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar el estado del pedido.",
        "error",
      );
    },
  });
}
