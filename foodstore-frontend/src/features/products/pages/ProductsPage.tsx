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
import { useCategories } from "@/features/categories";
import { Button } from "@/shared/components/ui/Button";
import { ConfirmModal } from "@/shared/components/ui/ConfirmModal";
import { ProductoList } from "../components/ProductoList";
import { ProductoModal } from "../components/ProductoModal";
import { useProducts } from "../hooks/useProducts";
import type {
  Producto,
  ProductoFormValues,
  ProductoPayload,
} from "../types/producto.types";

const columnHelper = createColumnHelper<Producto>();

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
});

export const ProductsPage = () => {
  const { categories } = useCategories();
  const {
    products,
    isPending,
    isError,
    error,
    refetch,
    createProduct,
    updateProduct,
    updateStock,
    isUpdatingStock,
    deleteProduct,
    toggleDisponible,
    togglingId,
    isSubmitting,
    isDeleting,
    modalError,
    deleteError,
    resetFormMutations,
    resetDeleteError,
  } = useProducts();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [productoSeleccionado, setProductoSeleccionado] =
    useState<Producto | null>(null);
  const [productoEliminar, setProductoEliminar] = useState<Producto | null>(
    null,
  );
  const [productoStock, setProductoStock] = useState<Producto | null>(null);
  const [nuevoStock, setNuevoStock] = useState<number>(0);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setProductoSeleccionado(null);
  };

  const handleSubmitForm = async (payload: ProductoPayload) => {
    try {
      if (productoSeleccionado) {
        await updateProduct({ id: productoSeleccionado.id, data: payload });
      } else {
        await createProduct(payload);
      }
      handleCloseModal();
    } catch {
      // El error queda en modalError y se muestra dentro del modal
    }
  };

  const handleOpenCreate = () => {
    resetFormMutations();
    setProductoSeleccionado(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (producto: Producto) => {
    resetFormMutations();
    setProductoSeleccionado(producto);
    setIsModalOpen(true);
  };

  const modalInitialValues: ProductoFormValues = productoSeleccionado
    ? {
        nombre: productoSeleccionado.nombre,
        descripcion: productoSeleccionado.descripcion ?? "",
        precio_base: productoSeleccionado.precio_base,
        imagen_url: productoSeleccionado.imagen_url ?? "",
        stock: productoSeleccionado.stock,
        disponible: productoSeleccionado.disponible,
        categoria_id: productoSeleccionado.categoria_id,
      }
    : {
        nombre: "",
        descripcion: "",
        precio_base: 0,
        imagen_url: "",
        stock: 10,
        disponible: true,
        categoria_id: categories[0]?.id ?? 0,
      };

  const handleOpenStock = (producto: Producto) => {
    setProductoStock(producto);
    setNuevoStock(producto.stock);
  };

  const handleConfirmStock = async () => {
    if (!productoStock || nuevoStock < 0) return;
    await updateStock({
      id: productoStock.id,
      data: {
        stock: Math.floor(nuevoStock),
        disponible: productoStock.disponible,
      },
    });
    setProductoStock(null);
  };

  const handleAskDelete = (producto: Producto) => {
    resetDeleteError();
    setProductoEliminar(producto);
  };

  const handleConfirmDelete = () => {
    if (!productoEliminar) return;
    deleteProduct(productoEliminar.id, {
      onSettled: () => setProductoEliminar(null),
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
        header: "Producto",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {row.original.imagen_url && (
              <img
                src={row.original.imagen_url}
                alt={row.original.nombre}
                className="h-9 w-9 rounded-lg object-cover border border-stone-200 dark:border-stone-700 shrink-0"
              />
            )}
            <div>
              <p className="font-semibold text-stone-900 dark:text-stone-100">
                {row.original.nombre}
              </p>
              {row.original.descripcion?.trim() && (
                <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1">
                  {row.original.descripcion}
                </p>
              )}
            </div>
          </div>
        ),
      }),
      columnHelper.accessor((row) => row.categoria.nombre, {
        id: "categoria",
        header: "Categoría",
        cell: (info) => (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("precio_base", {
        header: "Precio",
        cell: (info) => (
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {currencyFormatter.format(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor("stock", {
        header: "Stock",
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => handleOpenStock(row.original)}
            title="Clic para ajustar stock"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
              row.original.stock === 0
                ? "border-error/40 bg-red-50 text-error dark:bg-red-950/40 dark:text-red-300"
                : "border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:border-amber-400"
            }`}
          >
            <span>{row.original.stock} u.</span>
            <span className="text-[10px] opacity-70">✎</span>
          </button>
        ),
      }),
      columnHelper.accessor("disponible", {
        header: "Venta",
        cell: ({ row }) => {
          const producto = row.original;
          const isToggling = togglingId === producto.id;

          return (
            <button
              type="button"
              disabled={isToggling}
              onClick={() => toggleDisponible(producto)}
              title="Clic para cambiar disponibilidad"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                producto.disponible
                  ? "bg-green-50 dark:bg-green-950/40 border-success/40 text-success dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/40"
                  : "bg-stone-100 dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  producto.disponible ? "bg-success" : "bg-stone-400"
                }`}
              />
              {isToggling
                ? "Cambiando..."
                : producto.disponible
                  ? "Disponible"
                  : "Pausado"}
            </button>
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
    [togglingId, toggleDisponible],
  );

  const table = useReactTable({
    data: products,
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
            Gestión de Productos
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Administrá los productos, categorías, stock y disponibilidad del
            catálogo.
          </p>
        </div>

        <Button onClick={handleOpenCreate}>+ Nuevo producto</Button>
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

      <ProductoList
        table={table}
        isLoading={isPending}
        error={
          isError
            ? error instanceof Error
              ? error
              : new Error("Error al cargar productos")
            : null
        }
        isEmpty={products.length === 0}
        onRetry={() => refetch()}
        onCreate={handleOpenCreate}
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
      />

      {isModalOpen && (
        <ProductoModal
          key={
            productoSeleccionado
              ? `edit-${productoSeleccionado.id}`
              : "create-producto"
          }
          isEditing={Boolean(productoSeleccionado)}
          initialValues={modalInitialValues}
          categories={categories}
          isSubmitting={isSubmitting}
          errorMessage={modalError}
          onSubmitValues={handleSubmitForm}
          onClose={handleCloseModal}
        />
      )}

      {productoStock && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-stone-200 dark:border-stone-800 w-full max-w-sm p-6 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Ajustar stock
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Producto: <strong>{productoStock.nombre}</strong>
            </p>
            <div>
              <label
                htmlFor="ajuste-stock-input"
                className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
              >
                Nuevo stock (unidades)
              </label>
              <input
                id="ajuste-stock-input"
                type="number"
                min={0}
                step={1}
                value={nuevoStock}
                onChange={(e) =>
                  setNuevoStock(Math.max(0, Number(e.target.value)))
                }
                className="input-base"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setProductoStock(null)}
                disabled={isUpdatingStock}
              >
                Cancelar
              </Button>
              <Button onClick={handleConfirmStock} disabled={isUpdatingStock}>
                {isUpdatingStock ? "Guardando..." : "Guardar stock"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(productoEliminar)}
        title="Eliminar producto"
        message={`¿Seguro que querés eliminar el producto "${productoEliminar?.nombre ?? ""}"? Esta acción realizará una baja lógica en el catálogo.`}
        isPending={isDeleting}
        onCancel={() => setProductoEliminar(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
};
