import { Link, Outlet, useLocation } from "react-router-dom";

const ADMIN_TABS = [
  { to: "/admin/resumen", label: "Resumen" },
  { to: "/admin/pedidos", label: "Pedidos" },
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/categorias", label: "Categorías" },
  { to: "/admin/usuarios", label: "Usuarios" },
] as const;

export function AdminLayout() {
  const { pathname } = useLocation();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2 shadow-xs">
        <nav
          aria-label="Navegación del panel de administración"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ADMIN_TABS.map((tab) => {
            const active = pathname === tab.to;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                  active
                    ? "bg-brand text-brand-text shadow-xs"
                    : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <Outlet />
    </div>
  );
}
