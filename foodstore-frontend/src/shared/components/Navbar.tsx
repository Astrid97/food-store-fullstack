import { Link, useLocation, useNavigate } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import { useAuth } from "@/features/auth";
import { useCartStore } from "@/store/cartStore";
import { useThemeStore } from "@/store/themeStore";

export const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { user, isAdmin, logout } = useAuth();
  const cantidadCarrito = useCartStore((state) => state.cantidadTotal());
  const { darkMode, toggleTheme } = useThemeStore(
    useShallow((state) => ({
      darkMode: state.darkMode,
      toggleTheme: state.toggleTheme,
    })),
  );

  const isCatalogo = pathname === "/";
  const isCarrito = pathname === "/carrito" || pathname === "/checkout";
  const isMisPedidos = pathname === "/mis-pedidos";
  const isAdminPanel = pathname.startsWith("/admin");

  const linkClass = (active: boolean) =>
    `px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
      active
        ? "bg-brand text-brand-text"
        : "text-stone-300 hover:bg-stone-800 hover:text-white"
    }`;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-stone-900/95 dark:bg-stone-950/95 backdrop-blur-xs text-stone-100 border-b-4 border-brand shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand text-brand-text font-black text-lg flex items-center justify-center shadow-sm shrink-0">
            FS
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 block">
              Pedidos de Comida · UTN Programación IV
            </span>
            <h1 className="text-xl font-extrabold tracking-tight text-white leading-none">
              Food Store
            </h1>
          </div>
        </Link>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
          <nav className="flex flex-wrap items-center gap-1.5">
            <Link to="/" className={linkClass(isCatalogo)}>
              Catálogo
            </Link>
            {user && !isAdmin && (
              <Link to="/mis-pedidos" className={linkClass(isMisPedidos)}>
                Mis pedidos
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin/resumen" className={linkClass(isAdminPanel)}>
                Panel Admin
              </Link>
            )}
            {!isAdmin && (
              <Link
                to="/carrito"
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isCarrito
                    ? "bg-brand text-brand-text"
                    : "bg-stone-800 text-stone-100 hover:bg-stone-700"
                }`}
              >
                <span aria-hidden="true">🛒</span>
                <span>Carrito</span>
                {cantidadCarrito > 0 && (
                  <span className="ml-0.5 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-stone-950 text-xs font-extrabold">
                    {cantidadCarrito}
                  </span>
                )}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2.5 border-l border-stone-700 pl-3">
            <button
              type="button"
              onClick={toggleTheme}
              title={
                darkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
              }
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-stone-600 text-stone-200 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer"
            >
              {darkMode ? "☀ Claro" : "☾ Oscuro"}
            </button>

            {user ? (
              <>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-white leading-tight">
                    {user.full_name}
                  </p>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                    @{user.username} · {user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-600 text-stone-200 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link to="/login" className={linkClass(pathname === "/login")}>
                  Ingresar
                </Link>
                <Link
                  to="/register"
                  className={linkClass(pathname === "/register")}
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
