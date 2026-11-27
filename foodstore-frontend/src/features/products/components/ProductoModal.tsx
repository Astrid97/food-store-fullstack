import { useForm } from "@tanstack/react-form";
import type { Categoria } from "@/features/categories";
import { Button } from "@/shared/components/ui/Button";
import type {
  ProductoFormValues,
  ProductoPayload,
} from "../types/producto.types";

interface ProductoModalProps {
  isEditing: boolean;
  initialValues: ProductoFormValues;
  categories: Categoria[];
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmitValues: (payload: ProductoPayload) => Promise<void>;
  onClose: () => void;
}

export const ProductoModal = ({
  isEditing,
  initialValues,
  categories,
  isSubmitting,
  errorMessage,
  onSubmitValues,
  onClose,
}: ProductoModalProps) => {
  const form = useForm({
    defaultValues: initialValues,
    validators: {
      onSubmit: ({ value }) => {
        if (!value.nombre.trim()) {
          return { fields: { nombre: "El nombre es obligatorio." } };
        }
        if (!value.categoria_id || value.categoria_id <= 0) {
          return {
            fields: { categoria_id: "Seleccioná una categoría." },
          };
        }
        if (Number.isNaN(value.precio_base) || value.precio_base < 0) {
          return {
            fields: { precio_base: "El precio no puede ser negativo." },
          };
        }
        if (Number.isNaN(value.stock) || value.stock < 0) {
          return {
            fields: { stock: "El stock no puede ser negativo." },
          };
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      await onSubmitValues({
        nombre: value.nombre.trim(),
        descripcion: value.descripcion.trim(),
        precio_base: Number(value.precio_base),
        imagen_url: value.imagen_url.trim(),
        stock: Math.floor(Number(value.stock)),
        disponible: value.disponible,
        categoria_id: Number(value.categoria_id),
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
      aria-labelledby="producto-modal-title"
    >
      <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-stone-200 dark:border-stone-800 w-full max-w-lg overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <h2
            id="producto-modal-title"
            className="text-lg font-bold text-stone-900 dark:text-stone-100"
          >
            {isEditing ? "Editar Producto" : "Nuevo Producto"}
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
                if (!value.trim()) return "El nombre es obligatorio.";
                if (value.trim().length > 150)
                  return "El nombre no puede superar los 150 caracteres.";
                return undefined;
              },
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="producto-nombre"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Nombre del producto
                </label>
                <input
                  id="producto-nombre"
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Ej: Grande de Muzzarella"
                  className="input-base"
                />
                {renderFirstError(field.state.meta.errors)}
              </div>
            )}
          </form.Field>

          <form.Field
            name="categoria_id"
            validators={{
              onChange: ({ value }) =>
                !value || value <= 0
                  ? "Seleccioná una categoría."
                  : undefined,
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="producto-categoria"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Categoría
                </label>
                <select
                  id="producto-categoria"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(Number(e.target.value))}
                  className="input-base"
                >
                  <option value={0} disabled>
                    Seleccioná una categoría...
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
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
                  htmlFor="producto-descripcion"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Descripción (opcional)
                </label>
                <textarea
                  id="producto-descripcion"
                  rows={2}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Ej: Pizza al molde con salsa de tomate y abundante muzzarella"
                  className="input-base"
                />
                {renderFirstError(field.state.meta.errors)}
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.Field
              name="precio_base"
              validators={{
                onChange: ({ value }) => {
                  if (Number.isNaN(value)) return "Ingresá un precio válido.";
                  if (value < 0) return "El precio no puede ser negativo.";
                  return undefined;
                },
              }}
            >
              {(field) => (
                <div>
                  <label
                    htmlFor="producto-precio"
                    className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    Precio base ($)
                  </label>
                  <input
                    id="producto-precio"
                    type="number"
                    step="0.01"
                    min={0}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                    className="input-base"
                  />
                  {renderFirstError(field.state.meta.errors)}
                </div>
              )}
            </form.Field>

            <form.Field
              name="stock"
              validators={{
                onChange: ({ value }) => {
                  if (Number.isNaN(value) || !Number.isInteger(value)) {
                    return "Ingresá un entero válido.";
                  }
                  if (value < 0) return "El stock no puede ser negativo.";
                  return undefined;
                },
              }}
            >
              {(field) => (
                <div>
                  <label
                    htmlFor="producto-stock"
                    className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                  >
                    Stock
                  </label>
                  <input
                    id="producto-stock"
                    type="number"
                    step="1"
                    min={0}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                    className="input-base"
                  />
                  {renderFirstError(field.state.meta.errors)}
                </div>
              )}
            </form.Field>
          </div>

          <form.Field
            name="imagen_url"
            validators={{
              onChange: ({ value }) => {
                const trimmed = value.trim();
                if (!trimmed) return undefined;
                if (trimmed.startsWith("/")) return undefined;
                try {
                  new URL(trimmed);
                  return undefined;
                } catch {
                  return "Ingresá una URL válida (https://...) o ruta local (/img/productos/...).";
                }
              },
            }}
          >
            {(field) => (
              <div>
                <label
                  htmlFor="producto-imagen"
                  className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1"
                >
                  URL o ruta de imagen (opcional)
                </label>
                <input
                  id="producto-imagen"
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="/img/productos/pizza-muzzarella.jpg o https://..."
                  className="input-base"
                />
                {renderFirstError(field.state.meta.errors)}
              </div>
            )}
          </form.Field>

          <form.Field name="disponible">
            {(field) => (
              <label
                htmlFor="producto-disponible"
                className="inline-flex items-center gap-2.5 text-sm font-semibold text-stone-700 dark:text-stone-300 cursor-pointer select-none"
              >
                <input
                  id="producto-disponible"
                  type="checkbox"
                  checked={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-amber-500 cursor-pointer"
                />
                Disponible para la venta
              </label>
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
                      : "Crear producto"}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
      </div>
    </div>
  );
};
