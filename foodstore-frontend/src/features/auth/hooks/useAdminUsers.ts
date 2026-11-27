import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNotificationStore } from "@/store/notificationStore";
import { adminUsersService } from "../services/adminUsersService";
import type { UsuarioAuth } from "../types/auth.types";

const ADMIN_USUARIOS_QUERY_KEY = ["admin-usuarios"] as const;

export function useAdminUsers() {
  const queryClient = useQueryClient();
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  const usersQuery = useQuery<UsuarioAuth[]>({
    queryKey: ADMIN_USUARIOS_QUERY_KEY,
    queryFn: adminUsersService.listarUsuarios,
  });

  const activarMutation = useMutation({
    mutationFn: (id: number) => adminUsersService.activarUsuario(id),
    onSuccess: (usuario) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_USUARIOS_QUERY_KEY });
      showNotification(
        `Usuario ${usuario.full_name} (@${usuario.username}) activado.`,
        "success",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error ? err.message : "No se pudo activar el usuario.",
        "error",
      );
    },
  });

  const desactivarMutation = useMutation({
    mutationFn: (id: number) => adminUsersService.desactivarUsuario(id),
    onSuccess: (usuario) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_USUARIOS_QUERY_KEY });
      showNotification(
        `Usuario ${usuario.full_name} (@${usuario.username}) desactivado.`,
        "info",
      );
    },
    onError: (err) => {
      showNotification(
        err instanceof Error
          ? err.message
          : "No se pudo desactivar el usuario.",
        "error",
      );
    },
  });

  const actionError =
    (activarMutation.isError && activarMutation.error instanceof Error
      ? activarMutation.error.message
      : null) ||
    (desactivarMutation.isError && desactivarMutation.error instanceof Error
      ? desactivarMutation.error.message
      : null);

  const resetActionError = () => {
    activarMutation.reset();
    desactivarMutation.reset();
  };

  return {
    users: usersQuery.data ?? [],
    isPending: usersQuery.isPending,
    isError: usersQuery.isError,
    error: usersQuery.error,
    refetch: usersQuery.refetch,
    activarUsuario: activarMutation.mutate,
    desactivarUsuario: desactivarMutation.mutate,
    isActivatingId: activarMutation.isPending
      ? activarMutation.variables
      : null,
    isDeactivatingId: desactivarMutation.isPending
      ? desactivarMutation.variables
      : null,
    actionError,
    resetActionError,
  };
}
