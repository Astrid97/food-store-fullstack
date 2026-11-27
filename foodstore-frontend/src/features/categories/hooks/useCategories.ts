import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotificationStore } from "@/store/notificationStore";
import { categoriaService } from "../services/categoriaService";
import type { Categoria, CategoriaFormData } from "../types/categoria.types";

const CATEGORIAS_QUERY_KEY = ["categorias"] as const;

export function useCategories() {
  const queryClient = useQueryClient();
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  const query = useQuery<Categoria[]>({
    queryKey: CATEGORIAS_QUERY_KEY,
    queryFn: categoriaService.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CategoriaFormData) =>
      categoriaService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: CATEGORIAS_QUERY_KEY });
      showNotification(`Categoría "${created.nombre}" creada.`, "success");
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "Error al crear la categoría.",
        "error",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CategoriaFormData }) =>
      categoriaService.update(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: CATEGORIAS_QUERY_KEY });
      showNotification(`Categoría "${updated.nombre}" actualizada.`, "success");
    },
    onError: (err) => {
      showNotification(
        err instanceof Error
          ? err.message
          : "Error al actualizar la categoría.",
        "error",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoriaService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIAS_QUERY_KEY });
      showNotification("Categoría eliminada correctamente.", "info");
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "Error al eliminar la categoría.",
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
    categories: query.data ?? [],
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    createCategory: createMutation.mutateAsync,
    updateCategory: updateMutation.mutateAsync,
    deleteCategory: deleteMutation.mutate,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    modalError,
    deleteError,
    resetFormMutations,
    resetDeleteError: deleteMutation.reset,
  };
}
