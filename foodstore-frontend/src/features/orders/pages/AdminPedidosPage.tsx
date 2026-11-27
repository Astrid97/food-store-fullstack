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
import { BadgeEstado } from "@/shared/components/ui/BadgeEstado";
import { Button } from "@/shared/components/ui/Button";
import { ConfirmModal } from "@/shared/components/ui/ConfirmModal";
import { DataTable } from "@/shared/components/ui/DataTable";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { LoadingState } from "@/shared/components/ui/LoadingState";
import { useCambiarEstadoPedido, usePedidos } from "../hooks/useOrders";
import type { EstadoPedido, Pedido } from "../types/pedido.types";

const columnHelper = createColumnHelper<Pedido>();

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
});

const ESTADOS_FILTRO: { value: EstadoPedido | undefined; label: string }[] = [
  { value: undefined, label: "Todos" },
  { value: "PENDIENTE", label: "Pendientes" },
  { value: "EN_PREPARACION", label: "En preparación" },
  { value: "ENTREGADO", label: "Entregados" },
  { value: "CANCELADO", label: "Cancelados" },
];

export function AdminPedidosPage() {
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoPedido | undefined>(
    undefined,
  );
  const [pedidoACancelar, setPedidoACancelar] = useState<Pedido | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data, isPending, isError, error, refetch } = usePedidos({
    skip: 0,
    limit: 100,
    estado: estadoFiltro,
  });
  const cambiarEstadoMutation = useCambiarEstadoPedido();

  const pedidos = data?.items ?? [];

  const handleAvanzar = (pedidoId: number, nuevoEstado: EstadoPedido) => {
    cambiarEstadoMutation.mutate({ id: pedidoId, estado: nuevoEstado });
  };

  const handleConfirmCancel = () => {
    if (!pedidoACancelar) return;
    cambiarEstadoMutation.mutate(
      { id: pedidoACancelar.id, estado: "CANCELADO" },
      { onSettled: () => setPedidoACancelar(null) },
    );
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("id", {
        header: "Pedido",
        cell: ({ row }) => (
          <div>
            <p className="font-mono text-xs font-black text-stone-900 dark:text-stone-100">
              #{row.original.id}
            </p>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              {dateFormatter.format(new Date(row.original.created_at))}
            </p>
          </div>
        ),
      }),
      columnHelper.accessor("direccion_entrega", {
        header: "Entrega y Pago",
        cell: ({ row }) => (
          <div className="max-w-xs">
            <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
              {row.original.direccion_entrega}
            </p>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Cliente #{row.original.usuario_id} · {row.original.forma_pago}
            </p>
            {row.original.notas && (
              <p className="text-[11px] italic text-stone-500 dark:text-stone-400 truncate">
                “{row.original.notas}”
              </p>
            )}
          </div>
        ),
      }),
      columnHelper.accessor("items", {
        header: "Ítems",
        enableSorting: false,
        cell: (info) => (
          <ul className="space-y-0.5 text-xs text-stone-700 dark:text-stone-300">
            {info.getValue().map((item) => (
              <li key={item.producto_id}>
                <strong>{item.cantidad}×</strong> {item.nombre_producto}
              </li>
            ))}
          </ul>
        ),
      }),
      columnHelper.accessor("total", {
        header: "Total",
        cell: (info) => (
          <span className="font-extrabold text-stone-900 dark:text-stone-100">
            {currencyFormatter.format(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor("estado", {
        header: "Estado",
        cell: (info) => <BadgeEstado estado={info.getValue()} />,
      }),
      columnHelper.display({
        id: "acciones",
        header: "Acciones",
        enableSorting: false,
        cell: ({ row }) => {
          const pedido = row.original;
          const isProcessing =
            cambiarEstadoMutation.isPending &&
            cambiarEstadoMutation.variables?.id === pedido.id;

          if (pedido.estado === "PENDIENTE") {
            return (
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  className="px-2.5 py-1 text-xs"
                  disabled={isProcessing}
                  onClick={() => handleAvanzar(pedido.id, "EN_PREPARACION")}
                >
                  Preparar
                </Button>
                <Button
                  variant="danger"
                  className="px-2.5 py-1 text-xs"
                  disabled={isProcessing}
                  onClick={() => setPedidoACancelar(pedido)}
                >
                  Cancelar
                </Button>
              </div>
            );
          }

          if (pedido.estado === "EN_PREPARACION") {
            return (
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  className="px-2.5 py-1 text-xs"
                  disabled={isProcessing}
                  onClick={() => handleAvanzar(pedido.id, "ENTREGADO")}
                >
                  Entregar
                </Button>
                <Button
                  variant="danger"
                  className="px-2.5 py-1 text-xs"
                  disabled={isProcessing}
                  onClick={() => setPedidoACancelar(pedido)}
                >
                  Cancelar
                </Button>
              </div>
            );
          }

          return (
            <span className="text-xs italic text-stone-400 dark:text-stone-500">
              Estado terminal
            </span>
          );
        },
      }),
    ],
    [cambiarEstadoMutation.isPending, cambiarEstadoMutation.variables?.id],
  );

  const table = useReactTable({
    data: pedidos,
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
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
          Gestión de Pedidos
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
          Avanzá los pedidos según la máquina de estados o cancelalos con
          restitución automática de stock.
        </p>
      </div>

      {/* Filtro por estado */}
      <div className="flex flex-wrap items-center gap-2">
        {ESTADOS_FILTRO.map((opt) => {
          const active = estadoFiltro === opt.value;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => setEstadoFiltro(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-brand text-brand-text shadow-xs"
                  : "bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-amber-400"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {isPending ? (
        <LoadingState rows={5} label="Cargando pedidos..." />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "No se pudo cargar el listado de pedidos."
          }
          onRetry={() => refetch()}
        />
      ) : pedidos.length === 0 ? (
        <EmptyState
          title="Sin pedidos para mostrar"
          description={
            estadoFiltro
              ? `No hay pedidos en estado ${estadoFiltro}.`
              : "Todavía no se registraron pedidos en Food Store."
          }
          action={
            estadoFiltro ? (
              <Button
                variant="outline"
                onClick={() => setEstadoFiltro(undefined)}
              >
                Ver todos
              </Button>
            ) : undefined
          }
        />
      ) : (
        <DataTable
          table={table}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          searchPlaceholder="Buscar por dirección, forma de pago..."
        />
      )}

      <ConfirmModal
        isOpen={Boolean(pedidoACancelar)}
        title={`Cancelar pedido #${pedidoACancelar?.id ?? ""}`}
        message="¿Confirmás la cancelación de este pedido? El stock de cada producto se restituirá en la misma transacción."
        isPending={cambiarEstadoMutation.isPending}
        onCancel={() => setPedidoACancelar(null)}
        onConfirm={handleConfirmCancel}
      />
    </section>
  );
}
