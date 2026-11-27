from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.modules.productos.model import Producto


class Categoria(SQLModel, table=True):
    __tablename__ = "categoria"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    nombre: str = Field(
        min_length=2, max_length=100, unique=True, index=True, nullable=False
    )
    descripcion: str = Field(default="", max_length=500, nullable=False)
    activo: bool = Field(default=True, nullable=False)

    productos: list["Producto"] = Relationship(back_populates="categoria")
