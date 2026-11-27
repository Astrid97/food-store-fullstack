import { useForm } from "@tanstack/react-form";
import { Button } from "@/shared/components/ui/Button";
import type { CategoriaFormData } from "../types/categoria.types";

interface CategoriaModalProps {
  isEditing: boolean;
  initialValues: CategoriaFormData;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmitValues: (values: CategoriaFormData) => Promise<void>;
  onClose: () => void;
}

export const CategoriaModal = ({
  isEditing,
  initialValues,
  isSubmitting,
  errorMessage,
  onSubmitValues,
  onClose,
}: CategoriaModalProps) => {
  const form = useForm({
    defaultValues: initialValues,
    validators: {
      onSubmit: ({ value }) => {
        if (value.nombre.trim().length < 2) {
          return {
            fields: {
              nombre: "El nombre debe tener al menos 2 caracteres.",
            },
          };
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      await onSubmitValues({
        nombre: value.nombre.trim(),
        descripcion: value.descripcion.trim(),
      });
    },
  });

  const renderFirstError = (errors: unknown[]) => {
    const first = errors.find(Boolean);
    if (!first) return null;
    return <p className="mt-1 text-xs text-error">{String(first)}</p>;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="categoria-modal-title"
    >
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-stone-200 dark:border-stone-800 w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <h2
            id="categoria-modal-title"
            className="text-lg font-bold text-stone-900 dark:text-stone-100"
          >
            {isEditing ? "Editar Categoría" : "Nueva Categoría"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 font-bold text-lg cursor-pointer"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="p-6 space-y-4"
        >
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-error/40 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm font-medium text-error dark:text-red-300"
            >
              {errorMessage}
            </div>
          )}

          <form.Field
            name="nombre"
            validators={{
              onChange: ({ value }) => {
                if (value.trim().length < 2)
                  return "El nombre debe tener al menos 2 caracteres.";
                if (value.trim().length > 100)
                  return "El nombre no puede superar los 100 caracteres.";
                return undefined;
              },
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="categoria-nombre"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Nombre de la categoría
                </label>
                <input
                  id="categoria-nombre"
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Ej: Pizzas al Molde"
                  className="input-base"
                />
                {renderFirstError(field.state.meta.errors)}
              </div>
            )}
          </form.Field>

          <form.Field
            name="descripcion"
            validators={{
              onChange: ({ value }) =>
                value.length > 500
                  ? "La descripción no puede superar los 500 caracteres."
                  : undefined,
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="categoria-descripcion"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Descripción (opcional)
                </label>
                <textarea
                  id="categoria-descripcion"
                  rows={3}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Ej: Clásicas pizzas porteñas horneadas al molde"
                  className="input-base"
                />
                {renderFirstError(field.state.meta.errors)}
              </div>
            )}
          </form.Field>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, formSubmitting]) => (
                <Button
                  type="submit"
                  disabled={!canSubmit || formSubmitting || isSubmitting}
                >
                  {formSubmitting || isSubmitting
                    ? "Guardando..."
                    : isEditing
                      ? "Guardar cambios"
                      : "Crear categoría"}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </div>
    </div>
  );
};
