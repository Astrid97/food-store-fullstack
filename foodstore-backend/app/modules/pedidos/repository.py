from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from app.core.repository import BaseRepository

from .model import DetallePedido, Pedido


class PedidoRepository(BaseRepository[Pedido]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Pedido)

    def get_by_id_with_items(self, pedido_id: int) -> Pedido | None:
        statement = (
            select(Pedido)
            .options(selectinload(Pedido.items))  # type: ignore[arg-type]
            .where(Pedido.id == pedido_id)
        )
        return self.session.exec(statement).first()

    def add_detalle(self, detalle: DetallePedido) -> DetallePedido:
        self.session.add(detalle)
        self.session.flush()
        return detalle

    def list_by_usuario(
        self,
        *,
        usuario_id: int | None = None,
        skip: int = 0,
        limit: int = 20,
        estado: str | None = None,
    ) -> tuple[int, list[Pedido]]:
        filters = []
        if usuario_id is not None:
            filters.append(Pedido.usuario_id == usuario_id)
        if estado is not None:
            filters.append(Pedido.estado == estado)

        count_stmt = select(func.count(Pedido.id))  # type: ignore[arg-type]
        items_stmt = (
            select(Pedido)
            .options(selectinload(Pedido.items))  # type: ignore[arg-type]
            .order_by(Pedido.created_at.desc(), Pedido.id.desc())  # type: ignore[union-attr]
            .offset(skip)
            .limit(limit)
        )

        if filters:
            count_stmt = count_stmt.where(*filters)
            items_stmt = items_stmt.where(*filters)

        total = int(self.session.exec(count_stmt).one())
        items = list(self.session.exec(items_stmt).all())
        return total, items

    def count_by_estado(self) -> dict[str, int]:
        statement = select(Pedido.estado, func.count(Pedido.id)).group_by(  # type: ignore[arg-type]
            Pedido.estado
        )
        rows = self.session.exec(statement).all()
        return {str(estado): int(cantidad) for estado, cantidad in rows}

    def count_desde(self, fecha_desde: datetime) -> int:
        statement = select(func.count(Pedido.id)).where(  # type: ignore[arg-type]
            Pedido.created_at >= fecha_desde
        )
        return int(self.session.exec(statement).one())

    def sum_ingresos_entregados(self) -> float:
        statement = select(func.coalesce(func.sum(Pedido.total), 0.0)).where(
            Pedido.estado == "ENTREGADO"
        )
        return float(self.session.exec(statement).one())
