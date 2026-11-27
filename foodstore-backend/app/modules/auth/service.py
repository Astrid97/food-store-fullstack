from datetime import UTC, datetime

from app.core.database import session_factory
from app.core.exceptions import (
    AuthenticationError,
    ConflictError,
    InactiveUserError,
)
from app.core.security import create_access_token, hash_password, verify_password
from app.modules.usuarios.model import Usuario
from app.modules.usuarios.schema import UserCreate, UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class AuthService:
    def __init__(self, uow: UsuarioUnitOfWork) -> None:
        self.uow = uow

    def registrar(self, data: UserCreate) -> UserPublic:
        """Registra un usuario nuevo con rol 'user' y contraseña hasheada con bcrypt."""
        with self.uow as uow:
            if uow.usuarios.get_by_username(data.username):
                raise ConflictError(
                    f"El nombre de usuario '{data.username}' ya está en uso."
                )

            if uow.usuarios.get_by_email(str(data.email)):
                raise ConflictError(
                    f"Ya existe un usuario registrado con el email '{data.email}'."
                )

            nuevo = uow.usuarios.add(
                Usuario(
                    username=data.username,
                    full_name=data.full_name,
                    email=str(data.email),
                    hashed_password=hash_password(data.password),
                    role="user",
                    disabled=False,
                    created_at=datetime.now(UTC),
                )
            )
            return UserPublic.model_validate(nuevo)

    def autenticar(self, username: str, password: str) -> str:
        """Valida credenciales (401), estado activo (400) y emite JWT."""
        with self.uow as uow:
            usuario = uow.usuarios.get_by_username(username)
            if usuario is None or not verify_password(password, usuario.hashed_password):
                raise AuthenticationError("Credenciales incorrectas")

            if usuario.disabled:
                raise InactiveUserError("Cuenta de usuario desactivada")

            return create_access_token(
                data={"sub": usuario.username, "role": usuario.role}
            )


def get_auth_service() -> AuthService:
    return AuthService(UsuarioUnitOfWork(session_factory))
