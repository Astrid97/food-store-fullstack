from typing import TYPE_CHECKING, Optional

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.modules.categorias.model import Categoria
    from app.modules.pedidos.model import DetallePedido


class Producto(SQLModel, table=True):
    __tablename__ = "producto"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    categoria_id: int = Field(foreign_key="categoria.id", index=True, nullable=False)
    nombre: str = Field(max_length=150, index=True, nullable=False)
    descripcion: str = Field(default="", max_length=500, nullable=False)
    precio_base: float = Field(ge=0, nullable=False)
    imagen_url: str = Field(default="", max_length=500, nullable=False)
    stock: int = Field(default=0, ge=0, nullable=False)
    disponible: bool = Field(default=True, nullable=False)
    activo: bool = Field(default=True, nullable=False)

    categoria: Optional["Categoria"] = Relationship(back_populates="productos")
    detalles: list["DetallePedido"] = Relationship(back_populates="producto")
