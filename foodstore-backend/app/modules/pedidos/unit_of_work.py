from typing import Self

from app.core.unit_of_work import BaseUnitOfWork
from app.modules.productos.repository import ProductoRepository

from .repository import PedidoRepository


class PedidoUnitOfWork(BaseUnitOfWork):
    """Expone repositorios de pedidos y productos compartiendo la misma sesión transaccional."""

    pedidos: PedidoRepository
    productos: ProductoRepository

    def __enter__(self) -> Self:
        super().__enter__()
        self.pedidos = PedidoRepository(self.session)
        self.productos = ProductoRepository(self.session)
        return self
