import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useNotificationStore } from "@/store/notificationStore";
import { productoService } from "../services/productoService";
import type {
  Producto,
  ProductoFiltros,
  ProductoPayload,
  ProductosPaginados,
  ProductoStockPayload,
} from "../types/producto.types";

const PRODUCTOS_QUERY_KEY = ["productos"] as const;

export function useCatalogoProductos(filtros: ProductoFiltros) {
  return useQuery<ProductosPaginados>({
    queryKey: ["productos", "catalogo", filtros],
    queryFn: () => productoService.getPaginated(filtros),
    placeholderData: keepPreviousData,
  });
}

export function useProducts() {
  const queryClient = useQueryClient();
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  const query = useQuery<ProductosPaginados>({
    queryKey: ["productos", "admin"],
    queryFn: () => productoService.getPaginated({ skip: 0, limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (payload: ProductoPayload) => productoService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification(`Producto "${created.nombre}" creado.`, "success");
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "Error al crear el producto.",
        "error",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<ProductoPayload>;
    }) => productoService.update(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification(`Producto "${updated.nombre}" actualizado.`, "success");
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "Error al actualizar el producto.",
        "error",
      );
    },
  });

  const updateStockMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: ProductoStockPayload;
    }) => productoService.updateStock(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification(
        `Stock de "${updated.nombre}" actualizado (${updated.stock} u.).`,
        "success",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el stock del producto.",
        "error",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productoService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification("Producto eliminado correctamente.", "info");
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "Error al eliminar el producto.",
        "error",
      );
    },
  });

  const toggleDisponibleMutation = useMutation({
    mutationFn: (producto: Producto) =>
      productoService.updateStock(producto.id, {
        stock: producto.stock,
        disponible: !producto.disponible,
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTOS_QUERY_KEY });
      showNotification(
        `"${updated.nombre}" marcado como ${updated.disponible ? "disponible" : "no disponible"}.`,
        "info",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar la disponibilidad.",
        "error",
      );
    },
  });

  const modalError =
    (createMutation.isError && createMutation.error instanceof Error
      ? createMutation.error.message
      : null) ||
    (updateMutation.isError && updateMutation.error instanceof Error
      ? updateMutation.error.message
      : null);

  const deleteError =
    deleteMutation.isError && deleteMutation.error instanceof Error
      ? deleteMutation.error.message
      : null;

  const resetFormMutations = () => {
    createMutation.reset();
    updateMutation.reset();
  };

  return {
    products: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    createProduct: createMutation.mutateAsync,
    updateProduct: updateMutation.mutateAsync,
    updateStock: updateStockMutation.mutateAsync,
    isUpdatingStock: updateStockMutation.isPending,
    deleteProduct: deleteMutation.mutate,
    toggleDisponible: toggleDisponibleMutation.mutate,
    togglingId: toggleDisponibleMutation.isPending
      ? (toggleDisponibleMutation.variables?.id ?? null)
      : null,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    modalError,
    deleteError,
    resetFormMutations,
    resetDeleteError: deleteMutation.reset,
  };
}
