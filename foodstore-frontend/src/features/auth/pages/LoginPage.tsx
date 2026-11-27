import { useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Card } from "@/shared/components/ui/Card";
import { LoginForm } from "../components/LoginForm";
import { useAuth } from "../hooks/useAuth";
import type { LoginCredentials } from "../types/auth.types";

interface LoginLocationState {
  from?: { pathname: string };
  registered?: boolean;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LoginLocationState | null;
  const registeredSuccess = Boolean(locationState?.registered);
  const fromCheckout = locationState?.from?.pathname === "/checkout";
  const redirectTo = locationState?.from?.pathname ?? "/";

  const { user, isSubmitting, error, login, clearError } = useAuth();

  useEffect(() => {
    clearError();
  }, [clearError]);

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleLogin = async ({ username, password }: LoginCredentials) => {
    const ok = await login(username, password);
    if (ok) {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <Card>
        <div className="mb-6 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-brand text-brand-text font-black text-lg flex items-center justify-center shadow-sm">
            FS
          </div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100">
            Iniciar sesión
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Ingresá con tu usuario de Food Store para continuar.
          </p>
        </div>

        {fromCheckout && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-sm font-medium text-amber-800 dark:text-amber-300"
          >
            Iniciá sesión para confirmar tu pedido. Tu carrito sigue guardado.
          </div>
        )}

        {registeredSuccess && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-success/40 bg-green-50 dark:bg-green-950/40 px-3.5 py-2.5 text-sm font-medium text-success dark:text-green-300"
          >
            Cuenta creada correctamente. Ya podés iniciar sesión.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-error/40 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm font-medium text-error dark:text-red-300"
          >
            {error}
          </div>
        )}

        <LoginForm isSubmitting={isSubmitting} onSubmit={handleLogin} />

        <p className="mt-6 text-center text-sm text-stone-600 dark:text-stone-400">
          ¿No tenés cuenta?{" "}
          <Link
            to="/register"
            state={locationState}
            className="font-bold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 underline"
          >
            Registrate acá
          </Link>
        </p>
      </Card>
    </div>
  );
}
