from sqlalchemy import func
from sqlmodel import Session, select

from app.core.repository import BaseRepository

from .model import Categoria


class CategoriaRepository(BaseRepository[Categoria]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Categoria)

    def get_active_by_id(self, categoria_id: int) -> Categoria | None:
        statement = select(Categoria).where(
            Categoria.id == categoria_id,
            Categoria.activo == True,  # noqa: E712
        )
        return self.session.exec(statement).first()

    def get_by_nombre(self, nombre: str) -> Categoria | None:
        """Busca por nombre sin filtrar por activo (baja lógica no libera el nombre único)."""
        statement = select(Categoria).where(
            func.lower(Categoria.nombre) == nombre.strip().lower()
        )
        return self.session.exec(statement).first()

    def list_active(self, search: str | None = None) -> list[Categoria]:
        statement = select(Categoria).where(Categoria.activo == True)  # noqa: E712
        if search and search.strip():
            statement = statement.where(
                Categoria.nombre.ilike(f"%{search.strip()}%")  # type: ignore[union-attr]
            )
        statement = statement.order_by(Categoria.id)  # type: ignore[arg-type]
        return list(self.session.exec(statement).all())
