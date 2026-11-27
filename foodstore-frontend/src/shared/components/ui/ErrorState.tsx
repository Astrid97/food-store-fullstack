import { Button } from "./Button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = "No se pudieron cargar los datos. Verificá que el servidor esté activo.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-error/40 bg-red-50 dark:bg-red-950/40 p-5 text-error dark:text-red-300 space-y-3"
    >
      <p className="text-sm font-semibold">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
