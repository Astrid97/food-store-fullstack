import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/shared/components/ui/Button";
import type { LoginCredentials } from "../types/auth.types";

interface LoginFormProps {
  isSubmitting: boolean;
  onSubmit: (credentials: LoginCredentials) => Promise<void>;
}

const defaultValues: LoginCredentials = {
  username: "",
  password: "",
};

export function LoginForm({ isSubmitting, onSubmit }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: ({ value }) => {
        if (!value.username.trim()) {
          return { fields: { username: "El usuario es obligatorio." } };
        }
        if (!value.password) {
          return { fields: { password: "La contraseña es obligatoria." } };
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      await onSubmit({
        username: value.username.trim(),
        password: value.password,
      });
    },
  });

  return (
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
          onChange: ({ value }) =>
            !value.trim() ? "El nombre de usuario es obligatorio." : undefined,
          onBlur: ({ value }) =>
            !value.trim() ? "El nombre de usuario es obligatorio." : undefined,
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor="login-username"
              className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
            >
              Usuario
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="cliente123"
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
          onChange: ({ value }) =>
            !value ? "La contraseña es obligatoria." : undefined,
          onBlur: ({ value }) =>
            !value ? "La contraseña es obligatoria." : undefined,
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="••••••••"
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
            disabled={!canSubmit || formSubmitting || isSubmitting}
          >
            {formSubmitting || isSubmitting
              ? "Ingresando..."
              : "Iniciar sesión"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
