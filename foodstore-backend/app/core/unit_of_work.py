from collections.abc import Callable
from types import TracebackType
from typing import Self

from sqlmodel import Session


class BaseUnitOfWork:
    """Unidad de Trabajo base que centraliza el ciclo de vida de la transacción.

    Al entrar al bloque `with` abre una sesión nueva mediante `session_factory`.
    Al salir hace `commit()` si no hubo excepciones, o `rollback()` si ocurrió algún error,
    y garantiza el cierre de la sesión en un bloque `finally`.
    """

    def __init__(self, session_factory: Callable[[], Session]) -> None:
        self._session_factory = session_factory
        self.session: Session

    def __enter__(self) -> Self:
        self.session = self._session_factory()
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        try:
            if exc_type is not None:
                self.session.rollback()
            else:
                self.session.commit()
        finally:
            self.session.close()
