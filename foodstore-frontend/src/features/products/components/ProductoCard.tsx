import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { Button } from "@/shared/components/ui/Button";
import { useCartStore } from "@/store/cartStore";
import { useNotificationStore } from "@/store/notificationStore";
import type { Producto } from "../types/producto.types";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

interface ProductoCardProps {
  producto: Producto;
}

export function ProductoCard({ producto }: ProductoCardProps) {
  const [imgError, setImgError] = useState(false);
  const { isAdmin } = useAuth();
  const agregar = useCartStore((state) => state.agregar);
  const cambiarCantidad = useCartStore((state) => state.cambiarCantidad);
  const cantidadEnCarrito = useCartStore(
    (state) =>
      state.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0,
  );
  const showNotification = useNotificationStore(
    (state) => state.showNotification,
  );

  const sinStock = producto.stock <= 0;
  const noDisponible = !producto.disponible;
  const limiteAlcanzado = cantidadEnCarrito >= producto.stock;
  const bloqueado = sinStock || noDisponible || limiteAlcanzado;

  const handleAdd = () => {
    if (bloqueado) return;
    agregar({
      id: producto.id,
      nombre: producto.nombre,
      precio_base: producto.precio_base,
      imagen_url: producto.imagen_url,
      stock: producto.stock,
    });
    showNotification(`"${producto.nombre}" agregado al carrito.`, "success");
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs hover:shadow-md transition-all overflow-hidden">
      <div className="relative aspect-[4/3] w-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
        {producto.imagen_url && !imgError ? (
          <img
            src={producto.imagen_url}
            alt={producto.nombre}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-stone-400 dark:text-stone-600 gap-1">
            <span className="text-4xl" aria-hidden="true">
              🍽️
            </span>
            <span className="text-xs font-medium">Sin imagen</span>
          </div>
        )}

        <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-stone-950/75 backdrop-blur-xs text-amber-300 px-2.5 py-0.5 text-xs font-bold">
          {producto.categoria.nombre}
        </span>

        {noDisponible ? (
          <span className="absolute top-3 right-3 inline-flex items-center rounded-full bg-stone-900/85 text-stone-200 px-2.5 py-0.5 text-xs font-bold">
            No disponible
          </span>
        ) : sinStock ? (
          <span className="absolute top-3 right-3 inline-flex items-center rounded-full bg-red-600/90 text-white px-2.5 py-0.5 text-xs font-bold">
            Sin stock
          </span>
        ) : producto.stock <= 5 ? (
          <span className="absolute top-3 right-3 inline-flex items-center rounded-full bg-amber-500 text-stone-950 px-2.5 py-0.5 text-xs font-bold">
            Últimas {producto.stock} u.
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
          {producto.nombre}
        </h3>
        <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-400 line-clamp-2 flex-1">
          {producto.descripcion || "Preparado en el momento con ingredientes seleccionados."}
        </p>

        <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-black text-stone-900 dark:text-stone-100">
              {currencyFormatter.format(producto.precio_base)}
            </p>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Stock: {producto.stock} u.
            </p>
          </div>

          {isAdmin ? (
            <Link to="/admin/productos" className="shrink-0">
              <Button variant="outline" className="px-3 py-2 text-xs">
                Gestionar
              </Button>
            </Link>
          ) : cantidadEnCarrito > 0 && !noDisponible && !sinStock ? (
            <div className="inline-flex items-center rounded-xl border border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() =>
                  cambiarCantidad(producto.id, cantidadEnCarrito - 1)
                }
                aria-label={`Quitar una unidad de ${producto.nombre}`}
                className="px-2.5 py-1.5 text-sm font-black text-amber-800 dark:text-amber-300 hover:bg-amber-200/70 dark:hover:bg-amber-900/60 transition cursor-pointer"
              >
                −
              </button>
              <span className="px-2.5 py-1.5 text-xs font-black text-stone-900 dark:text-stone-100 min-w-7 text-center">
                {cantidadEnCarrito}
              </span>
              <button
                type="button"
                disabled={limiteAlcanzado}
                onClick={() =>
                  cambiarCantidad(producto.id, cantidadEnCarrito + 1)
                }
                aria-label={`Agregar otra unidad de ${producto.nombre}`}
                className="px-2.5 py-1.5 text-sm font-black text-amber-800 dark:text-amber-300 hover:bg-amber-200/70 dark:hover:bg-amber-900/60 transition disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          ) : (
            <Button
              onClick={handleAdd}
              disabled={bloqueado}
              className="px-3.5 py-2 text-xs shrink-0"
            >
              {noDisponible ? "Pausado" : sinStock ? "Agotado" : "Agregar"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
