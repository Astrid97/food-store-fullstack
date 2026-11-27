interface LoadingStateProps {
  rows?: number;
  label?: string;
}

export function LoadingState({
  rows = 4,
  label = "Cargando datos...",
}: LoadingStateProps) {
  return (
    <div
      className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm space-y-3"
      aria-busy="true"
      aria-label={label}
    >
      <div className="h-5 w-40 animate-pulse rounded-lg bg-stone-200 dark:bg-stone-700" />
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-12 w-full animate-pulse rounded-xl bg-stone-200/80 dark:bg-stone-800"
          />
        ))}
      </div>
    </div>
  );
}
