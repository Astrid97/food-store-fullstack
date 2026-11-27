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
import { ConfirmModal } from "@/shared/components/ui/ConfirmModal";
import { CategoriaList } from "../components/CategoriaList";
import { CategoriaModal } from "../components/CategoriaModal";
import { useCategories } from "../hooks/useCategories";
import type { Categoria, CategoriaFormData } from "../types/categoria.types";

const columnHelper = createColumnHelper<Categoria>();

export const CategoriasPage = () => {
  const {
    categories,
    isPending,
    isError,
    error,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
    isSubmitting,
    isDeleting,
    modalError,
    deleteError,
    resetFormMutations,
    resetDeleteError,
  } = useCategories();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState<Categoria | null>(null);
  const [categoriaEliminar, setCategoriaEliminar] = useState<Categoria | null>(
    null,
  );

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCategoriaSeleccionada(null);
  };

  const handleSubmitForm = async (values: CategoriaFormData) => {
    try {
      if (categoriaSeleccionada) {
        await updateCategory({ id: categoriaSeleccionada.id, data: values });
      } else {
        await createCategory(values);
      }
      handleCloseModal();
    } catch {
      // El error queda registrado en modalError y se muestra dentro del modal
    }
  };

  const handleOpenCreate = () => {
    resetFormMutations();
    setCategoriaSeleccionada(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (categoria: Categoria) => {
    resetFormMutations();
    setCategoriaSeleccionada(categoria);
    setIsModalOpen(true);
  };

  const modalInitialValues: CategoriaFormData = categoriaSeleccionada
    ? {
        nombre: categoriaSeleccionada.nombre,
        descripcion: categoriaSeleccionada.descripcion ?? "",
      }
    : {
        nombre: "",
        descripcion: "",
      };

  const handleAskDelete = (categoria: Categoria) => {
    resetDeleteError();
    setCategoriaEliminar(categoria);
  };

  const handleConfirmDelete = () => {
    if (!categoriaEliminar) return;
    deleteCategory(categoriaEliminar.id, {
      onSettled: () => setCategoriaEliminar(null),
    });
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => (
          <span className="font-mono text-xs font-bold text-stone-500 dark:text-stone-400">
            #{info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("nombre", {
        header: "Nombre",
        cell: (info) => (
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("descripcion", {
        header: "Descripción",
        cell: (info) => {
          const val = info.getValue();
          return (
            <span className="text-stone-600 dark:text-stone-400">
              {val?.trim() ? val : "Sin descripción"}
            </span>
          );
        },
      }),
      columnHelper.display({
        id: "acciones",
        header: "Acciones",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="px-3 py-1.5 text-xs"
              onClick={() => handleOpenEdit(row.original)}
            >
              Editar
            </Button>
            <Button
              variant="danger"
              className="px-3 py-1.5 text-xs"
              onClick={() => handleAskDelete(row.original)}
            >
              Eliminar
            </Button>
          </div>
        ),
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: categories,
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
            Gestión de Categorías
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Administrá las categorías del catálogo de Food Store.
          </p>
        </div>

        <Button onClick={handleOpenCreate}>+ Nueva categoría</Button>
      </div>

      {deleteError && (
        <div
          role="alert"
          className="rounded-xl border border-error/40 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm font-semibold text-error dark:text-red-300 flex items-center justify-between gap-4"
        >
          <span>{deleteError}</span>
          <button
            type="button"
            onClick={resetDeleteError}
            className="font-bold hover:opacity-75 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <CategoriaList
        table={table}
        isLoading={isPending}
        error={
          isError
            ? error instanceof Error
              ? error
              : new Error("Error al cargar categorías")
            : null
        }
        isEmpty={categories.length === 0}
        onRetry={() => refetch()}
        onCreate={handleOpenCreate}
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />

      {isModalOpen && (
        <CategoriaModal
          key={
            categoriaSeleccionada
              ? `edit-${categoriaSeleccionada.id}`
              : "create-categoria"
          }
          isEditing={Boolean(categoriaSeleccionada)}
          initialValues={modalInitialValues}
          isSubmitting={isSubmitting}
          errorMessage={modalError}
          onSubmitValues={handleSubmitForm}
          onClose={handleCloseModal}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(categoriaEliminar)}
        title="Eliminar categoría"
        message={`¿Seguro que querés eliminar la categoría "${categoriaEliminar?.nombre ?? ""}"? Esta acción realizará una baja lógica en el catálogo.`}
        isPending={isDeleting}
        onCancel={() => setCategoriaEliminar(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
};
