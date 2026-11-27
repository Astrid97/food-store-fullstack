import { Link } from "react-router-dom";
import { Button } from "@/shared/components/ui/Button";
import { Card } from "@/shared/components/ui/Card";

export function UnauthorizedPage() {
  return (
    <div className="max-w-lg mx-auto py-12">
      <Card className="text-center space-y-4">
        <span className="inline-flex items-center rounded-full bg-red-50 dark:bg-red-950/40 border border-error/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-error dark:text-red-300">
          Error 403 · Acceso denegado
        </span>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100">
          No tenés permisos para acceder a esta sección
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          Esta vista requiere un rol superior (por ejemplo, administrador). Si
          creés que se trata de un error, consultá con el administrador del
          sistema.
        </p>
        <div className="pt-2">
          <Link to="/categorias">
            <Button>Volver al catálogo</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default UnauthorizedPage;
