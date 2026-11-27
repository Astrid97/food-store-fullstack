import { useState } from "react";
import { useCategories } from "@/features/categories";
import { Button } from "@/shared/components/ui/Button";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { ProductoCard } from "../components/ProductoCard";
import { useCatalogoProductos } from "../hooks/useProducts";

const PAGE_SIZE = 6;

export function CatalogoPage() {
  const [searchInput, setSearchInput] = useState("");
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(0);

  const { categories } = useCategories();
  const { data, isPending, isError, error, refetch, isFetching } =
    useCatalogoProductos({
      skip: page * PAGE_SIZE,
      limit: PAGE_SIZE,
      search: searchInput.trim() || undefined,
      categoria_id: categoriaId,
      disponible: true,
    });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleSelectCategoria = (id: number | undefined) => {
    setCategoriaId(id);
    setPage(0);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(0);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setCategoriaId(undefined);
    setPage(0);
  };

  return (
    <section className="space-y-6">
      {/* Hero + Buscador */}
      <div className="rounded-2xl bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 dark:from-stone-900 dark:to-stone-950 border border-stone-700/60 p-6 sm:p-8 text-white shadow-md">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Menú del día · Delivery y Retiro
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Pedí tu comida favorita en minutos
          </h2>
          <p className="text-sm sm:text-base text-stone-300">
            Recorré nuestro catálogo, armá tu carrito y confirmá tu pedido con
            pago en efectivo o transferencia.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="search"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Buscar pizzas, hamburguesas, empanadas..."
                aria-label="Buscar productos"
                className="w-full rounded-xl bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 px-4 py-2.5 text-sm font-medium border border-stone-300 dark:border-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            {(searchInput || categoriaId !== undefined) && (
              <Button
                variant="outline"
                onClick={handleClearFilters}
                className="bg-stone-800 text-stone-100 border-stone-600 hover:bg-stone-700"
              >
                Limpiar filtros
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Barra horizontal de categorías */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => handleSelectCategoria(undefined)}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
            categoriaId === undefined
              ? "bg-brand text-brand-text shadow-xs"
              : "bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-amber-400"
          }`}
        >
          Todas
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategoria(cat.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              categoriaId === cat.id
                ? "bg-brand text-brand-text shadow-xs"
                : "bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-amber-400"
            }`}
          >
            {cat.nombre}
          </button>
        ))}
      </div>

      {/* Grilla de productos */}
      {isPending ? (
        <div
          aria-busy="true"
          aria-label="Cargando catálogo..."
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-stone-200 dark:bg-stone-800" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-3/4 rounded bg-stone-200 dark:bg-stone-800" />
                <div className="h-3 w-full rounded bg-stone-100 dark:bg-stone-800/70" />
                <div className="pt-3 flex items-center justify-between">
                  <div className="h-6 w-20 rounded bg-stone-200 dark:bg-stone-800" />
                  <div className="h-8 w-24 rounded-lg bg-stone-200 dark:bg-stone-800" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "No se pudo cargar el catálogo."
          }
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No encontramos productos"
          description="Probá con otra búsqueda o seleccioná otra categoría."
          action={
            searchInput || categoriaId !== undefined ? (
              <Button onClick={handleClearFilters}>Ver todo el catálogo</Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>
              Mostrando {page * PAGE_SIZE + 1}–
              {Math.min((page + 1) * PAGE_SIZE, total)} de {total} productos
            </span>
            {isFetching && (
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                Actualizando...
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((producto) => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>

          {/* Paginación en el servidor */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                ← Anterior
              </Button>
              <span className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                Página {page + 1} de {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Siguiente →
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
