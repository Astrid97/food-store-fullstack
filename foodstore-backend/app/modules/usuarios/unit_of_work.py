from typing import Self

from app.core.unit_of_work import BaseUnitOfWork

from .repository import UsuarioRepository


class UsuarioUnitOfWork(BaseUnitOfWork):
    usuarios: UsuarioRepository

    def __enter__(self) -> Self:
        super().__enter__()
        self.usuarios = UsuarioRepository(self.session)
        return self
