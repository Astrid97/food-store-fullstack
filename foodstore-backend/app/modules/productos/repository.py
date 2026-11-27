from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from app.core.repository import BaseRepository

from .model import Producto


class ProductoRepository(BaseRepository[Producto]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Producto)

    def get_active_by_id(self, producto_id: int) -> Producto | None:
        statement = (
            select(Producto)
            .options(selectinload(Producto.categoria))  # type: ignore[arg-type]
            .where(
                Producto.id == producto_id,
                Producto.activo == True,  # noqa: E712
            )
        )
        return self.session.exec(statement).first()

    def search(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
    ) -> tuple[int, list[Producto]]:
        filters = [Producto.activo == True]  # noqa: E712

        if search and search.strip():
            filters.append(
                Producto.nombre.ilike(f"%{search.strip()}%")  # type: ignore[union-attr]
            )
        if categoria_id is not None:
            filters.append(Producto.categoria_id == categoria_id)
        if disponible is not None:
            filters.append(Producto.disponible == disponible)

        count_stmt = select(func.count(Producto.id)).where(*filters)  # type: ignore[arg-type]
        total = int(self.session.exec(count_stmt).one())

        items_stmt = (
            select(Producto)
            .options(selectinload(Producto.categoria))  # type: ignore[arg-type]
            .where(*filters)
            .order_by(Producto.id)  # type: ignore[arg-type]
            .offset(skip)
            .limit(limit)
        )
        items = list(self.session.exec(items_stmt).all())
        return total, items
