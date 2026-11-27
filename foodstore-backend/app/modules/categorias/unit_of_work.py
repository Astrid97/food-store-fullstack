from typing import Self

from app.core.unit_of_work import BaseUnitOfWork

from .repository import CategoriaRepository


class CategoriaUnitOfWork(BaseUnitOfWork):
    categorias: CategoriaRepository

    def __enter__(self) -> Self:
        super().__enter__()
        self.categorias = CategoriaRepository(self.session)
        return self
