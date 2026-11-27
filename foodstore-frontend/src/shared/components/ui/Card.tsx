import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({
  title,
  actions,
  children,
  className = "",
}: CardProps) {
  return (
    <article
      className={`rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 ${className}`}
    >
      {title && (
        <h3 className="mb-2 text-lg font-bold text-stone-900 dark:text-stone-100">
          {title}
        </h3>
      )}
      {children}
      {actions && (
        <div className="mt-4 flex justify-end gap-2">{actions}</div>
      )}
    </article>
  );
}
