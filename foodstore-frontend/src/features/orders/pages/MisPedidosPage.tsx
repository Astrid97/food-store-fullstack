import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { BadgeEstado } from "@/shared/components/ui/BadgeEstado";
import { Button } from "@/shared/components/ui/Button";
import { Card } from "@/shared/components/ui/Card";
import { ConfirmModal } from "@/shared/components/ui/ConfirmModal";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { LoadingState } from "@/shared/components/ui/LoadingState";
import { useCancelarPedido, usePedidos } from "../hooks/useOrders";
import type { Pedido } from "../types/pedido.types";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function MisPedidosPage() {
  const { user } = useAuth();
  const [pedidoACancelar, setPedidoACancelar] = useState<Pedido | null>(null);
  const { data, isPending, isError, error, refetch } = usePedidos({
    skip: 0,
    limit: 50,
  });
  const cancelarMutation = useCancelarPedido();

  // Garantiza mostrar solo pedidos propios incluso si un admin navega manualmente a /mis-pedidos
  const pedidos = (data?.items ?? []).filter(
    (p) => user === null || p.usuario_id === user.id,
  );

  const handleConfirmCancel = () => {
    if (!pedidoACancelar) return;
    cancelarMutation.mutate(pedidoACancelar.id, {
      onSettled: () => setPedidoACancelar(null),
    });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
            Mis pedidos
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Seguí el estado de tus compras. Podés cancelar un pedido mientras
            figure como Pendiente.
          </p>
        </div>
        <Link to="/">
          <Button variant="outline">+ Hacer otro pedido</Button>
        </Link>
      </div>

      {isPending ? (
        <LoadingState rows={4} label="Cargando tus pedidos..." />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "No se pudieron cargar tus pedidos."
          }
          onRetry={() => refetch()}
        />
      ) : pedidos.length === 0 ? (
        <EmptyState
          title="Todavía no hiciste pedidos"
          description="Cuando confirmes una compra desde el carrito, vas a ver el detalle y su seguimiento acá."
          action={
            <Link to="/">
              <Button>Explorar catálogo</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {pedidos.map((pedido) => (
            <Card key={pedido.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 dark:border-stone-800 pb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-black text-stone-900 dark:text-stone-100">
                    Pedido #{pedido.id}
                  </span>
                  <BadgeEstado estado={pedido.estado} />
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    {dateFormatter.format(new Date(pedido.created_at))}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-black text-stone-900 dark:text-stone-100">
                    {currencyFormatter.format(pedido.total)}
                  </span>
                  {pedido.estado === "PENDIENTE" && (
                    <Button
                      variant="danger"
                      className="px-3 py-1.5 text-xs"
                      disabled={cancelarMutation.isPending}
                      onClick={() => setPedidoACancelar(pedido)}
                    >
                      Cancelar pedido
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 dark:text-stone-400">
                <p>
                  <strong className="text-stone-800 dark:text-stone-200">
                    Entrega:
                  </strong>{" "}
                  {pedido.direccion_entrega}
                </p>
                <p>
                  <strong className="text-stone-800 dark:text-stone-200">
                    Forma de pago:
                  </strong>{" "}
                  {pedido.forma_pago}
                </p>
                {pedido.notas && (
                  <p className="sm:col-span-2">
                    <strong className="text-stone-800 dark:text-stone-200">
                      Notas:
                    </strong>{" "}
                    {pedido.notas}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/70 dark:border-stone-800 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                  Detalle de ítems
                </p>
                <ul className="divide-y divide-stone-200/70 dark:divide-stone-700/60 text-sm">
                  {pedido.items.map((item) => (
                    <li
                      key={`${pedido.id}-${item.producto_id}`}
                      className="py-1.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-stone-800 dark:text-stone-200">
                        <strong>{item.cantidad}×</strong> {item.nombre_producto}{" "}
                        <span className="text-xs text-stone-500 dark:text-stone-400">
                          ({currencyFormatter.format(item.precio_unitario)} c/u)
                        </span>
                      </span>
                      <span className="font-bold text-stone-900 dark:text-stone-100">
                        {currencyFormatter.format(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(pedidoACancelar)}
        title={`Cancelar pedido #${pedidoACancelar?.id ?? ""}`}
        message="¿Seguro que querés cancelar este pedido?"
        isPending={cancelarMutation.isPending}
        onCancel={() => setPedidoACancelar(null)}
        onConfirm={handleConfirmCancel}
      />
    </section>
  );
}
