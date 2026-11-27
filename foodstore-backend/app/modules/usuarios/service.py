from app.core.database import session_factory
from app.core.exceptions import BusinessRuleError, NotFoundError

from .schema import UserPublic
from .unit_of_work import UsuarioUnitOfWork


class UsuarioService:
    def __init__(self, uow: UsuarioUnitOfWork) -> None:
        self.uow = uow

    def obtener_por_username(self, username: str) -> UserPublic | None:
        with self.uow as uow:
            usuario = uow.usuarios.get_by_username(username)
            if usuario is None:
                return None
            return UserPublic.model_validate(usuario)

    def listar_todos(self) -> list[UserPublic]:
        with self.uow as uow:
            usuarios = uow.usuarios.list_all()
            return [UserPublic.model_validate(u) for u in usuarios]

    def activar(self, user_id: int) -> UserPublic:
        with self.uow as uow:
            usuario = uow.usuarios.get_by_id(user_id)
            if usuario is None:
                raise NotFoundError("Usuario no encontrado")

            usuario.disabled = False
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)

    def desactivar(self, user_id: int, current_admin_id: int) -> UserPublic:
        if user_id == current_admin_id:
            raise BusinessRuleError("No podés desactivar tu propia cuenta")

        with self.uow as uow:
            usuario = uow.usuarios.get_by_id(user_id)
            if usuario is None:
                raise NotFoundError("Usuario no encontrado")

            usuario.disabled = True
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)


def get_usuario_service() -> UsuarioService:
    return UsuarioService(UsuarioUnitOfWork(session_factory))
