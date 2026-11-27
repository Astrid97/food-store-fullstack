from app.core.database import session_factory
from app.core.exceptions import ConflictError, NotFoundError

from .model import Categoria
from .schema import CategoriaCreate, CategoriaRead, CategoriaUpdate
from .unit_of_work import CategoriaUnitOfWork


class CategoriaNoEncontrada(NotFoundError):
    """La categoría solicitada no existe o está dada de baja."""


class NombreDuplicado(ConflictError):
    """Ya existe una categoría con ese nombre."""


class CategoriaService:
    def __init__(self, uow: CategoriaUnitOfWork) -> None:
        self.uow = uow

    def listar(self, search: str | None = None) -> list[CategoriaRead]:
        with self.uow as uow:
            categorias = uow.categorias.list_active(search=search)
            return [CategoriaRead.model_validate(c) for c in categorias]

    def obtener_por_id(self, categoria_id: int) -> CategoriaRead:
        with self.uow as uow:
            categoria = uow.categorias.get_active_by_id(categoria_id)
            if categoria is None:
                raise CategoriaNoEncontrada("Categoría no encontrada")
            return CategoriaRead.model_validate(categoria)

    def crear(self, data: CategoriaCreate) -> CategoriaRead:
        with self.uow as uow:
            if uow.categorias.get_by_nombre(data.nombre):
                raise NombreDuplicado(
                    f"Ya existe una categoría con el nombre '{data.nombre}'"
                )

            nueva = uow.categorias.add(
                Categoria(
                    nombre=data.nombre,
                    descripcion=data.descripcion,
                    activo=True,
                )
            )
            return CategoriaRead.model_validate(nueva)

    def actualizar(
        self, categoria_id: int, data: CategoriaUpdate
    ) -> CategoriaRead:
        with self.uow as uow:
            categoria = uow.categorias.get_active_by_id(categoria_id)
            if categoria is None:
                raise CategoriaNoEncontrada("Categoría no encontrada")

            updates = data.model_dump(exclude_unset=True)
            if "nombre" in updates and updates["nombre"] is not None:
                existente = uow.categorias.get_by_nombre(updates["nombre"])
                if existente is not None and existente.id != categoria_id:
                    raise NombreDuplicado(
                        f"Ya existe una categoría con el nombre '{updates['nombre']}'"
                    )
                categoria.nombre = updates["nombre"]

            if "descripcion" in updates and updates["descripcion"] is not None:
                categoria.descripcion = updates["descripcion"]

            uow.categorias.add(categoria)
            return CategoriaRead.model_validate(categoria)

    def eliminar(self, categoria_id: int) -> None:
        with self.uow as uow:
            categoria = uow.categorias.get_active_by_id(categoria_id)
            if categoria is None:
                raise CategoriaNoEncontrada("Categoría no encontrada")

            categoria.activo = False
            uow.categorias.add(categoria)


def get_categoria_service() -> CategoriaService:
    return CategoriaService(CategoriaUnitOfWork(session_factory))
