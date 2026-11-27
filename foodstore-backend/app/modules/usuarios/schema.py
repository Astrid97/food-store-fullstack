from datetime import datetime
from typing import Annotated

from pydantic import EmailStr, StringConstraints, field_validator
from sqlmodel import Field, SQLModel


class UserCreate(SQLModel):
    username: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=3, max_length=50),
    ]
    full_name: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=2, max_length=120),
    ]
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

    @field_validator("username", mode="after")
    @classmethod
    def normalizar_username(cls, v: str) -> str:
        return v.strip().lower()

    @field_validator("email", mode="after")
    @classmethod
    def normalizar_email(cls, v: EmailStr) -> str:
        return str(v).strip().lower()

    @field_validator("password", mode="after")
    @classmethod
    def validar_bytes_password(cls, v: str) -> str:
        if len(v.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar los 72 bytes.")
        return v


class UserPublic(SQLModel):
    id: int
    username: str
    full_name: str
    email: str
    role: str
    disabled: bool
    created_at: datetime
