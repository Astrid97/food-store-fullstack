import type { Table } from "@tanstack/react-table";
import { Button } from "@/shared/components/ui/Button";
import { DataTable } from "@/shared/components/ui/DataTable";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { LoadingState } from "@/shared/components/ui/LoadingState";
import type { Categoria } from "../types/categoria.types";

interface CategoriaListProps {
  table: Table<Categoria>;
  isLoading: boolean;
  error: Error | null;
  isEmpty: boolean;
  onRetry: () => void;
  onCreate?: () => void;
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
}

export const CategoriaList = ({
  table,
  isLoading,
  error,
  isEmpty,
  onRetry,
  onCreate,
  globalFilter,
  onGlobalFilterChange,
}: CategoriaListProps) => {
  if (isLoading) {
    return <LoadingState rows={5} label="Cargando categorías..." />;
  }

  if (error) {
    return (
      <ErrorState
        message={
          error.message ||
          "No se pudieron cargar las categorías. Verificá que el backend esté activo."
        }
        onRetry={onRetry}
      />
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        title="Sin categorías"
        description="Todavía no hay categorías cargadas en el catálogo."
        action={
          onCreate ? (
            <Button onClick={onCreate}>+ Nueva categoría</Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <DataTable
      table={table}
      globalFilter={globalFilter}
      onGlobalFilterChange={onGlobalFilterChange}
      searchPlaceholder="Buscar categoría por nombre..."
    />
  );
};
