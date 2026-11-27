import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import { useAuthStore, type Role } from "@/features/auth";

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const { status, hasRole } = useAuthStore(
    useShallow((state) => ({
      status: state.status,
      hasRole: state.hasRole,
    })),
  );

  if (status === "checking") {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-stone-600 dark:text-stone-400">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-stone-300 dark:border-stone-700 border-t-amber-500" />
        <p className="text-sm font-medium">Verificando sesión...</p>
      </div>
    );
  }

  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(...allowedRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
