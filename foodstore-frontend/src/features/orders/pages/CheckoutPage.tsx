import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/shared/components/ui/Button";
import { Card } from "@/shared/components/ui/Card";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { useCartStore } from "@/store/cartStore";
import { useCrearPedido } from "../hooks/useOrders";
import type { FormaPago } from "../types/pedido.types";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

interface CheckoutFormValues {
  direccion_entrega: string;
  forma_pago: FormaPago;
  notas: string;
}

const defaultValues: CheckoutFormValues = {
  direccion_entrega: "",
  forma_pago: "EFECTIVO",
  notas: "",
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, vaciar, total } = useCartStore(
    useShallow((state) => ({
      items: state.items,
      vaciar: state.vaciar,
      total: state.total,
    })),
  );

  const crearPedidoMutation = useCrearPedido();

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: ({ value }) => {
        const dir = value.direccion_entrega.trim();
        if (dir.length < 5) {
          return {
            fields: {
              direccion_entrega:
                "La dirección debe tener al menos 5 caracteres.",
            },
          };
        }
        if (dir.length > 200) {
          return {
            fields: {
              direccion_entrega:
                "La dirección no puede superar los 200 caracteres.",
            },
          };
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      try {
        await crearPedidoMutation.mutateAsync({
          items: items.map((item) => ({
            producto_id: item.producto_id,
            cantidad: item.cantidad,
          })),
          forma_pago: value.forma_pago,
          direccion_entrega: value.direccion_entrega.trim(),
          notas: value.notas.trim(),
        });
        vaciar();
        navigate("/mis-pedidos", { replace: true });
      } catch {
        // El error queda en crearPedidoMutation.error y en el toast global
      }
    },
  });

  if (items.length === 0) {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <EmptyState
          title="No hay productos para confirmar"
          description="Agregá al menos un producto al carrito antes de realizar un pedido."
          action={
            <Link to="/">
              <Button>Volver al catálogo</Button>
            </Link>
          }
        />
      </section>
    );
  }

  const montoTotal = total();

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
          Confirmar pedido
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
          Indicá la dirección de entrega y cómo preferís abonar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2">
          {crearPedidoMutation.isError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-error/40 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm font-medium text-error dark:text-red-300"
            >
              {crearPedidoMutation.error instanceof Error
                ? crearPedidoMutation.error.message
                : "No se pudo crear el pedido."}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
            className="space-y-5"
          >
            <form.Field
              name="direccion_entrega"
              validators={{
                onChange: ({ value }) => {
                  const len = value.trim().length;
                  if (len < 5)
                    return "La dirección debe tener al menos 5 caracteres.";
                  if (len > 200)
                    return "La dirección no puede superar los 200 caracteres.";
                  return undefined;
                },
              }}
            >
              {(field) => (
                <div>
                  <label
                    htmlFor="checkout-direccion"
                    className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    Dirección de entrega
                  </label>
                  <input
                    id="checkout-direccion"
                    type="text"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Ej: Av. San Martín 1250, Piso 3B"
                    className="input-base"
                  />
                  {field.state.meta.errors[0] && (
                    <p className="mt-1 text-xs text-error">
                      {String(field.state.meta.errors[0])}
                    </p>
                  )}
                </div>
              )}
            </form.Field>

            <form.Field name="forma_pago">
              {(field) => (
                <div>
                  <span className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-2">
                    Forma de pago
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        {
                          value: "EFECTIVO",
                          title: "Efectivo",
                          desc: "Abonás al recibir el pedido",
                        },
                        {
                          value: "TRANSFERENCIA",
                          title: "Transferencia",
                          desc: "Alias / CBU al confirmar",
                        },
                      ] as const
                    ).map((opt) => {
                      const active = field.state.value === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                            active
                              ? "border-amber-500 bg-amber-50/70 dark:bg-amber-950/30"
                              : "border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600"
                          }`}
                        >
                          <input
                            type="radio"
                            name="forma_pago"
                            value={opt.value}
                            checked={active}
                            onChange={() => field.handleChange(opt.value)}
                            className="mt-1 accent-amber-500"
                          />
                          <div>
                            <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                              {opt.title}
                            </p>
                            <p className="text-xs text-stone-500 dark:text-stone-400">
                              {opt.desc}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </form.Field>

            <form.Field name="notas">
              {(field) => (
                <div>
                  <label
                    htmlFor="checkout-notas"
                    className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    Notas adicionales (opcional)
                  </label>
                  <textarea
                    id="checkout-notas"
                    rows={3}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Ej: Sin aceitunas, tocar timbre 3B..."
                    className="input-base"
                  />
                </div>
              )}
            </form.Field>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              <Link to="/carrito" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">
                  ← Volver al carrito
                </Button>
              </Link>
              <form.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
              >
                {([canSubmit, formSubmitting]) => (
                  <Button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-2.5"
                    disabled={
                      !canSubmit ||
                      formSubmitting ||
                      crearPedidoMutation.isPending
                    }
                  >
                    {formSubmitting || crearPedidoMutation.isPending
                      ? "Confirmando..."
                      : `Confirmar pedido (${currencyFormatter.format(montoTotal)})`}
                  </Button>
                )}
              </form.Subscribe>
            </div>
          </form>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
            Tu compra
          </h3>
          <ul className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
            {items.map((item) => (
              <li
                key={item.producto_id}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-stone-900 dark:text-stone-100">
                    {item.cantidad}× {item.nombre}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {currencyFormatter.format(item.precio_unitario)} c/u
                  </p>
                </div>
                <span className="font-bold text-stone-900 dark:text-stone-100">
                  {currencyFormatter.format(
                    item.precio_unitario * item.cantidad,
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-stone-200 dark:border-stone-800 pt-3 flex justify-between items-baseline">
            <span className="font-bold text-stone-900 dark:text-stone-100">
              Total a pagar
            </span>
            <span className="text-xl font-black text-stone-900 dark:text-stone-100">
              {currencyFormatter.format(montoTotal)}
            </span>
          </div>
        </Card>
      </div>
    </section>
  );
}
