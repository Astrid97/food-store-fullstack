import { Link, useNavigate } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/shared/components/ui/Button";
import { Card } from "@/shared/components/ui/Card";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { useCartStore } from "@/store/cartStore";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function CarritoPage() {
  const navigate = useNavigate();
  const { items, cambiarCantidad, quitar, vaciar, total } = useCartStore(
    useShallow((state) => ({
      items: state.items,
      cambiarCantidad: state.cambiarCantidad,
      quitar: state.quitar,
      vaciar: state.vaciar,
      total: state.total,
    })),
  );

  const montoTotal = total();

  if (items.length === 0) {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <EmptyState
          title="Tu carrito está vacío"
          description="Explorá nuestro catálogo y agregá tus platos favoritos para armar tu pedido."
          action={
            <Link to="/">
              <Button>Ir al catálogo</Button>
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
            Tu carrito
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Revisá tus productos antes de confirmar el pedido.
          </p>
        </div>
        <Button variant="outline" onClick={vaciar} className="text-xs">
          Vaciar carrito
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <Card key={item.producto_id} className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {item.imagen_url ? (
                    <img
                      src={item.imagen_url}
                      alt={item.nombre}
                      className="h-16 w-16 rounded-xl object-cover border border-stone-200 dark:border-stone-700 shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-2xl shrink-0">
                      🍽️
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-stone-900 dark:text-stone-100">
                      {item.nombre}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {currencyFormatter.format(item.precio_unitario)} c/u ·
                      Stock máx: {item.stock_disponible}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        cambiarCantidad(item.producto_id, item.cantidad - 1)
                      }
                      aria-label="Restar unidad"
                      className="px-3 py-1.5 text-sm font-bold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-3 py-1.5 text-sm font-extrabold text-stone-900 dark:text-stone-100 min-w-9 text-center">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      disabled={item.cantidad >= item.stock_disponible}
                      onClick={() =>
                        cambiarCantidad(item.producto_id, item.cantidad + 1)
                      }
                      aria-label="Sumar unidad"
                      className="px-3 py-1.5 text-sm font-bold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-extrabold text-stone-900 dark:text-stone-100 min-w-24 text-right">
                    {currencyFormatter.format(
                      item.precio_unitario * item.cantidad,
                    )}
                  </p>

                  <button
                    type="button"
                    onClick={() => quitar(item.producto_id)}
                    title="Quitar del carrito"
                    className="text-stone-400 hover:text-error font-bold text-sm cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="space-y-4">
          <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            Resumen del pedido
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-stone-600 dark:text-stone-400">
              <span>Productos ({items.length})</span>
              <span>{currencyFormatter.format(montoTotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600 dark:text-stone-400">
              <span>Envío</span>
              <span className="font-semibold text-success dark:text-green-400">
                Sin cargo
              </span>
            </div>
          </div>
          <div className="border-t border-stone-200 dark:border-stone-800 pt-3 flex justify-between items-baseline">
            <span className="font-bold text-stone-900 dark:text-stone-100">
              Total
            </span>
            <span className="text-2xl font-black text-stone-900 dark:text-stone-100">
              {currencyFormatter.format(montoTotal)}
            </span>
          </div>

          <Button
            className="w-full py-2.5"
            onClick={() => navigate("/checkout")}
          >
            Finalizar compra
          </Button>
          <Link to="/" className="block text-center">
            <Button variant="outline" className="w-full">
              Seguir comprando
            </Button>
          </Link>
        </Card>
      </div>
    </section>
  );
}
