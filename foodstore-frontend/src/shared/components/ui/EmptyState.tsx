import type { ReactNode } from "react";
import { Card } from "./Card";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="border-dashed border-stone-300 dark:border-stone-700 py-10 text-center">
      <h3 className="text-base font-bold text-stone-800 dark:text-stone-100">
        {title}
      </h3>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
        {description}
      </p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}
