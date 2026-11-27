import type { Table } from "@tanstack/react-table";
import { Button } from "@/shared/components/ui/Button";
import { DataTable } from "@/shared/components/ui/DataTable";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { LoadingState } from "@/shared/components/ui/LoadingState";
import type { Producto } from "../types/producto.types";

interface ProductoListProps {
  table: Table<Producto>;
  isLoading: boolean;
  error: Error | null;
  isEmpty: boolean;
  onRetry: () => void;
  onCreate?: () => void;
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
}

export const ProductoList = ({
  table,
  isLoading,
  error,
  isEmpty,
  onRetry,
  onCreate,
  globalFilter,
  onGlobalFilterChange,
}: ProductoListProps) => {
  if (isLoading) {
    return <LoadingState rows={5} label="Cargando productos..." />;
  }

  if (error) {
    return (
      <ErrorState
        message={
          error.message ||
          "No se pudieron cargar los productos. Verificá que el backend esté activo."
        }
        onRetry={onRetry}
      />
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        title="Sin productos"
        description="Todavía no hay productos cargados en el catálogo."
        action={
          onCreate ? (
            <Button onClick={onCreate}>+ Nuevo producto</Button>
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
      searchPlaceholder="Buscar producto por nombre..."
    />
  );
};
