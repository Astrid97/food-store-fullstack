export type EstadoPedidoVisual =
  | "PENDIENTE"
  | "EN_PREPARACION"
  | "ENTREGADO"
  | "CANCELADO"
  | string;

const ESTADO_CONFIG: Record<string, { label: string; className: string }> = {
  PENDIENTE: {
    label: "Pendiente",
    className:
      "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700",
  },
  EN_PREPARACION: {
    label: "En preparación",
    className:
      "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-700",
  },
  ENTREGADO: {
    label: "Entregado",
    className:
      "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/40 dark:text-green-300 dark:border-green-700",
  },
  CANCELADO: {
    label: "Cancelado",
    className:
      "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700",
  },
};

interface BadgeEstadoProps {
  estado: EstadoPedidoVisual;
}

export function BadgeEstado({ estado }: BadgeEstadoProps) {
  const cfg = ESTADO_CONFIG[estado] ?? {
    label: estado,
    className:
      "bg-stone-100 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}
