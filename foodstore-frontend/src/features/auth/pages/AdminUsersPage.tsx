import { useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { Button } from "@/shared/components/ui/Button";
import { DataTable } from "@/shared/components/ui/DataTable";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { LoadingState } from "@/shared/components/ui/LoadingState";
import { useAdminUsers } from "../hooks/useAdminUsers";
import { useAuth } from "../hooks/useAuth";
import type { UsuarioAuth } from "../types/auth.types";

const columnHelper = createColumnHelper<UsuarioAuth>();

export function AdminUsersPage() {
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;

  const {
    users,
    isPending,
    isError,
    error,
    refetch,
    activarUsuario,
    desactivarUsuario,
    isActivatingId,
    isDeactivatingId,
    actionError,
    resetActionError,
  } = useAdminUsers();

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("username", {
        header: "Usuario",
        cell: (info) => (
          <span className="font-mono text-xs font-bold text-stone-700 dark:text-stone-300">
            @{info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("full_name", {
        header: "Nombre",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-stone-900 dark:text-stone-100">
              {row.original.full_name}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {row.original.email}
            </p>
          </div>
        ),
      }),
      columnHelper.accessor("role", {
        header: "Rol",
        cell: (info) => {
          const role = info.getValue();
          return (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
                role === "admin"
                  ? "bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700"
                  : "bg-stone-100 text-stone-700 border border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700"
              }`}
            >
              {role}
            </span>
          );
        },
      }),
      columnHelper.accessor("disabled", {
        header: "Estado",
        cell: (info) =>
          !info.getValue() ? (
            <span className="inline-flex items-center rounded-full bg-green-50 dark:bg-green-950/40 border border-success/30 px-2.5 py-0.5 text-xs font-semibold text-success dark:text-green-300">
              Activo
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-red-50 dark:bg-red-950/40 border border-error/30 px-2.5 py-0.5 text-xs font-semibold text-error dark:text-red-300">
              Desactivado
            </span>
          ),
      }),
      columnHelper.display({
        id: "acciones",
        header: "Acciones",
        enableSorting: false,
        cell: ({ row }) => {
          const usuario = row.original;
          const isSelf = usuario.id === currentUserId;
          const isProcessing =
            isActivatingId === usuario.id || isDeactivatingId === usuario.id;

          if (isSelf) {
            return (
              <span className="text-xs font-medium text-stone-400 dark:text-stone-500 italic">
                Tu sesión
              </span>
            );
          }

          return !usuario.disabled ? (
            <Button
              variant="danger"
              className="px-3 py-1.5 text-xs"
              disabled={isProcessing}
              onClick={() => desactivarUsuario(usuario.id)}
            >
              {isProcessing ? "Procesando..." : "Desactivar"}
            </Button>
          ) : (
            <Button
              variant="primary"
              className="px-3 py-1.5 text-xs"
              disabled={isProcessing}
              onClick={() => activarUsuario(usuario.id)}
            >
              {isProcessing ? "Procesando..." : "Activar"}
            </Button>
          );
        },
      }),
    ],
    [
      currentUserId,
      isActivatingId,
      isDeactivatingId,
      activarUsuario,
      desactivarUsuario,
    ],
  );

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting, pagination, globalFilter },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
          Administración de Usuarios
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
          Gestioná el acceso de las cuentas registradas en Food Store.
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-error/40 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm font-semibold text-error dark:text-red-300 flex items-center justify-between gap-4"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={resetActionError}
            className="font-bold hover:opacity-75 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {isPending ? (
        <LoadingState rows={5} label="Cargando usuarios..." />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "No se pudo cargar el listado de usuarios."
          }
          onRetry={() => refetch()}
        />
      ) : users.length === 0 ? (
        <EmptyState
          title="Sin usuarios"
          description="No se encontraron usuarios registrados."
        />
      ) : (
        <DataTable
          table={table}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          searchPlaceholder="Buscar por usuario, nombre o email..."
        />
      )}
    </section>
  );
}
