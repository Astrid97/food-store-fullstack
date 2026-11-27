import { useEffect, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/shared/components/ui/Button";
import { Card } from "@/shared/components/ui/Card";
import { useAuth } from "../hooks/useAuth";
import type { RegisterPayload } from "../types/auth.types";

const defaultValues: RegisterPayload = {
  username: "",
  full_name: "",
  email: "",
  password: "",
};

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as {
    from?: { pathname: string };
  } | null;

  const { user, register, registerError, clearRegisterError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    clearRegisterError();
  }, [clearRegisterError]);

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: ({ value }) => {
        if (value.username.trim().length < 3) {
          return {
            fields: {
              username: "El usuario debe tener al menos 3 caracteres.",
            },
          };
        }
        if (value.full_name.trim().length < 2) {
          return {
            fields: {
              full_name: "El nombre completo es obligatorio.",
            },
          };
        }
        if (!value.email.trim()) {
          return { fields: { email: "El email es obligatorio." } };
        }
        if (value.password.length < 8) {
          return {
            fields: {
              password: "La contraseña debe tener al menos 8 caracteres.",
            },
          };
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      const ok = await register({
        username: value.username.trim(),
        full_name: value.full_name.trim(),
        email: value.email.trim(),
        password: value.password,
      });
      if (ok) {
        navigate("/login", {
          replace: true,
          state: { registered: true, from: locationState?.from },
        });
      }
    },
  });

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <Card>
        <div className="mb-6 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-brand text-brand-text font-black text-lg flex items-center justify-center shadow-sm">
            FS
          </div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100">
            Crear cuenta
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Registrate para confirmar pedidos y seguir tus entregas.
          </p>
        </div>

        {registerError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-error/40 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm font-medium text-error dark:text-red-300"
          >
            {registerError}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-4"
        >
          <form.Field
            name="username"
            validators={{
              onChange: ({ value }) => {
                const v = value.trim();
                if (v.length < 3) {
                  return "El usuario debe tener al menos 3 caracteres.";
                }
                if (v.length > 50) {
                  return "El usuario no puede superar los 50 caracteres.";
                }
                if (/\s/.test(v)) {
                  return "El usuario no puede contener espacios.";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Nombre de usuario
                </label>
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="mariagonzalez"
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

          <form.Field
            name="full_name"
            validators={{
              onChange: ({ value }) =>
                value.trim().length < 2
                  ? "Ingresá tu nombre completo."
                  : undefined,
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Nombre completo
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  autoComplete="name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="María González"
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

          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) => {
                const v = value.trim();
                if (!v) return "El email es obligatorio.";
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
                  return "Ingresá un email válido.";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="maria@foodstore.com"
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

          <form.Field
            name="password"
            validators={{
              onChange: ({ value }) => {
                if (value.length < 8) {
                  return "La contraseña debe tener al menos 8 caracteres.";
                }
                if (value.length > 72) {
                  return "La contraseña no puede superar los 72 caracteres.";
                }
                return undefined;
              },
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="input-base pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {field.state.meta.errors[0] && (
                  <p className="mt-1 text-xs text-error">
                    {String(field.state.meta.errors[0])}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, formSubmitting]) => (
              <Button
                type="submit"
                className="w-full py-2.5"
                disabled={!canSubmit || formSubmitting}
              >
                {formSubmitting ? "Creando cuenta..." : "Registrarse"}
              </Button>
            )}
          </form.Subscribe>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600 dark:text-stone-400">
          ¿Ya tenés cuenta?{" "}
          <Link
            to="/login"
            state={locationState}
            className="font-bold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 underline"
          >
            Iniciá sesión
          </Link>
        </p>
      </Card>
    </div>
  );
}
