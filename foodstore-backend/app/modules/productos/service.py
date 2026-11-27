from app.core.database import session_factory
from app.core.exceptions import NotFoundError
from app.modules.categorias.service import CategoriaNoEncontrada

from .model import Producto
from .schema import (
    ProductoCreate,
    ProductoRead,
    ProductosPaginados,
    ProductoStockUpdate,
    ProductoUpdate,
)
from .unit_of_work import ProductoUnitOfWork


class ProductoNoEncontrado(NotFoundError):
    """El producto solicitado no existe o está dado de baja."""


class ProductoService:
    def __init__(self, uow: ProductoUnitOfWork) -> None:
        self.uow = uow

    def listar(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
    ) -> ProductosPaginados:
        with self.uow as uow:
            total, items = uow.productos.search(
                skip=skip,
                limit=limit,
                search=search,
                categoria_id=categoria_id,
                disponible=disponible,
            )
            return ProductosPaginados(
                total=total,
                items=[ProductoRead.model_validate(p) for p in items],
            )

    def obtener_por_id(self, producto_id: int) -> ProductoRead:
        with self.uow as uow:
            producto = uow.productos.get_active_by_id(producto_id)
            if producto is None:
                raise ProductoNoEncontrado("Producto no encontrado")
            return ProductoRead.model_validate(producto)

    def crear(self, data: ProductoCreate) -> ProductoRead:
        with self.uow as uow:
            categoria = uow.categorias.get_active_by_id(data.categoria_id)
            if categoria is None:
                raise CategoriaNoEncontrada(
                    f"La categoría {data.categoria_id} no existe o está dada de baja"
                )

            nuevo = uow.productos.add(
                Producto(
                    categoria_id=data.categoria_id,
                    nombre=data.nombre,
                    descripcion=data.descripcion,
                    precio_base=data.precio_base,
                    imagen_url=data.imagen_url,
                    stock=data.stock,
                    disponible=data.disponible,
                    activo=True,
                )
            )
            nuevo.categoria = categoria
            return ProductoRead.model_validate(nuevo)

    def actualizar(self, producto_id: int, data: ProductoUpdate) -> ProductoRead:
        with self.uow as uow:
            producto = uow.productos.get_active_by_id(producto_id)
            if producto is None:
                raise ProductoNoEncontrado("Producto no encontrado")

            updates = data.model_dump(exclude_unset=True)

            if "categoria_id" in updates and updates["categoria_id"] is not None:
                nueva_cat = uow.categorias.get_active_by_id(updates["categoria_id"])
                if nueva_cat is None:
                    raise CategoriaNoEncontrada(
                        f"La categoría {updates['categoria_id']} no existe o está dada de baja"
                    )
                producto.categoria_id = updates["categoria_id"]
                producto.categoria = nueva_cat

            for field_name in (
                "nombre",
                "descripcion",
                "precio_base",
                "imagen_url",
                "stock",
                "disponible",
            ):
                if field_name in updates and updates[field_name] is not None:
                    setattr(producto, field_name, updates[field_name])

            uow.productos.add(producto)
            return ProductoRead.model_validate(producto)

    def actualizar_stock(
        self, producto_id: int, data: ProductoStockUpdate
    ) -> ProductoRead:
        with self.uow as uow:
            producto = uow.productos.get_active_by_id(producto_id)
            if producto is None:
                raise ProductoNoEncontrado("Producto no encontrado")

            producto.stock = data.stock
            if data.disponible is not None:
                producto.disponible = data.disponible

            uow.productos.add(producto)
            return ProductoRead.model_validate(producto)

    def eliminar(self, producto_id: int) -> None:
        with self.uow as uow:
            producto = uow.productos.get_active_by_id(producto_id)
            if producto is None:
                raise ProductoNoEncontrado("Producto no encontrado")

            producto.activo = False
            uow.productos.add(producto)


def get_producto_service() -> ProductoService:
    return ProductoService(ProductoUnitOfWork(session_factory))
