import { Link } from "react-router-dom";
import { Button } from "@/shared/components/ui/Button";
import { Card } from "@/shared/components/ui/Card";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { LoadingState } from "@/shared/components/ui/LoadingState";
import { useResumenPedidos } from "../hooks/useOrders";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function AdminResumenPage() {
  const { data, isPending, isError, error, refetch } = useResumenPedidos();

  if (isPending) {
    return <LoadingState rows={4} label="Cargando resumen del negocio..." />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : "No se pudo cargar el resumen de pedidos."
        }
        onRetry={() => refetch()}
      />
    );
  }

  const cards = [
    {
      label: "Pedidos pendientes",
      value: String(data.pendientes),
      accent: "border-l-4 border-l-amber-500",
      textClass: "text-amber-600 dark:text-amber-400",
      hint: "Esperando pasar a preparación",
    },
    {
      label: "En preparación",
      value: String(data.en_preparacion),
      accent: "border-l-4 border-l-blue-500",
      textClass: "text-blue-600 dark:text-blue-400",
      hint: "Actualmente en cocina",
    },
    {
      label: "Entregados",
      value: String(data.entregados),
      accent: "border-l-4 border-l-green-500",
      textClass: "text-green-600 dark:text-green-400",
      hint: "Pedidos completados",
    },
    {
      label: "Cancelados",
      value: String(data.cancelados),
      accent: "border-l-4 border-l-red-500",
      textClass: "text-red-600 dark:text-red-400",
      hint: "Stock restituido automáticamente",
    },
    {
      label: "Pedidos de hoy",
      value: String(data.pedidos_hoy),
      accent: "border-l-4 border-l-stone-500",
      textClass: "text-stone-900 dark:text-stone-100",
      hint: "Ingresados en la jornada",
    },
    {
      label: "Ingresos entregados",
      value: currencyFormatter.format(data.ingresos_entregados),
      accent: "border-l-4 border-l-emerald-500",
      textClass: "text-emerald-600 dark:text-emerald-400",
      hint: "Suma de pedidos ENTREGADO",
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
            Resumen del Negocio
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Indicadores en tiempo real de pedidos y facturación entregada.
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          Actualizar indicadores
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.label} className={`${card.accent} space-y-1.5`}>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {card.label}
            </p>
            <p className={`text-3xl font-black ${card.textClass}`}>
              {card.value}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {card.hint}
            </p>
          </Card>
        ))}
      </div>

      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
            Accesos rápidos de gestión
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Administrá los pedidos entrantes, el stock del catálogo o las
            cuentas de usuario.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/pedidos">
            <Button>Gestionar pedidos</Button>
          </Link>
          <Link to="/admin/productos">
            <Button variant="outline">Productos y stock</Button>
          </Link>
        </div>
      </Card>
    </section>
  );
}
