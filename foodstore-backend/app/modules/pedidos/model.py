from datetime import UTC, datetime
from typing import TYPE_CHECKING, Optional

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.modules.productos.model import Producto
    from app.modules.usuarios.model import Usuario


class Pedido(SQLModel, table=True):
    __tablename__ = "pedido"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    usuario_id: int = Field(foreign_key="usuario.id", index=True, nullable=False)
    estado: str = Field(default="PENDIENTE", max_length=20, nullable=False)
    forma_pago: str = Field(max_length=20, nullable=False)
    direccion_entrega: str = Field(min_length=5, max_length=200, nullable=False)
    notas: str = Field(default="", max_length=500, nullable=False)
    total: float = Field(default=0.0, ge=0, nullable=False)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(UTC), nullable=False
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(UTC), nullable=False
    )

    usuario: Optional["Usuario"] = Relationship(back_populates="pedidos")
    items: list["DetallePedido"] = Relationship(back_populates="pedido")


class DetallePedido(SQLModel, table=True):
    __tablename__ = "detalle_pedido"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id", index=True, nullable=False)
    producto_id: int = Field(foreign_key="producto.id", index=True, nullable=False)
    cantidad: int = Field(ge=1, nullable=False)
    nombre_producto: str = Field(max_length=150, nullable=False)
    precio_unitario: float = Field(ge=0, nullable=False)
    subtotal: float = Field(ge=0, nullable=False)

    pedido: Optional["Pedido"] = Relationship(back_populates="items")
    producto: Optional["Producto"] = Relationship(back_populates="detalles")
