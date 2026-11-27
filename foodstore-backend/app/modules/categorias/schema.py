from typing import Annotated

from pydantic import StringConstraints, field_validator
from sqlmodel import Field, SQLModel


class CategoriaCreate(SQLModel):
    nombre: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=2, max_length=100),
    ]
    descripcion: Annotated[str, Field(default="", max_length=500)] = ""

    @field_validator("descripcion", mode="before")
    @classmethod
    def normalizar_descripcion(cls, v: str | None) -> str:
        if v is None:
            return ""
        return v.strip()


class CategoriaUpdate(SQLModel):
    nombre: Annotated[
        str | None,
        StringConstraints(strip_whitespace=True, min_length=2, max_length=100),
    ] = None
    descripcion: Annotated[str | None, Field(default=None, max_length=500)] = None

    @field_validator("descripcion", mode="before")
    @classmethod
    def normalizar_descripcion(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return v.strip()


class CategoriaRead(SQLModel):
    id: int
    nombre: str
    descripcion: str
    activo: bool
