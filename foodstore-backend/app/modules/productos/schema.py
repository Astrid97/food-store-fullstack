from typing import Annotated

from pydantic import StringConstraints, field_validator
from sqlmodel import Field, SQLModel

from app.modules.categorias.schema import CategoriaRead


class ProductoCreate(SQLModel):
    nombre: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=150),
    ]
    descripcion: Annotated[str, Field(default="", max_length=500)] = ""
    precio_base: Annotated[float, Field(ge=0)]
    imagen_url: Annotated[str, Field(default="", max_length=500)] = ""
    stock: Annotated[int, Field(default=0, ge=0)] = 0
    disponible: bool = True
    categoria_id: Annotated[int, Field(gt=0)]

    @field_validator("descripcion", "imagen_url", mode="before")
    @classmethod
    def normalizar_texto_opcional(cls, v: str | None) -> str:
        if v is None:
            return ""
        return v.strip()


class ProductoUpdate(SQLModel):
    nombre: Annotated[
        str | None,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=150),
    ] = None
    descripcion: Annotated[str | None, Field(default=None, max_length=500)] = None
    precio_base: Annotated[float | None, Field(default=None, ge=0)] = None
    imagen_url: Annotated[str | None, Field(default=None, max_length=500)] = None
    stock: Annotated[int | None, Field(default=None, ge=0)] = None
    disponible: bool | None = None
    categoria_id: Annotated[int | None, Field(default=None, gt=0)] = None

    @field_validator("descripcion", "imagen_url", mode="before")
    @classmethod
    def normalizar_texto_opcional(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return v.strip()


class ProductoStockUpdate(SQLModel):
    stock: Annotated[int, Field(ge=0)]
    disponible: bool | None = None


class ProductoRead(SQLModel):
    id: int
    categoria_id: int
    nombre: str
    descripcion: str
    precio_base: float
    imagen_url: str
    stock: int
    disponible: bool
    activo: bool
    categoria: CategoriaRead


class ProductosPaginados(SQLModel):
    total: int
    items: list[ProductoRead]
