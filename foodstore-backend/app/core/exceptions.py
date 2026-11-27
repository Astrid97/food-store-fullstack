class DomainError(Exception):
    """Excepción base para errores de reglas de negocio en la capa Service."""

    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


class NotFoundError(DomainError):
    """Recurso inexistente o dado de baja lógicamente (Router -> 404)."""


class ConflictError(DomainError):
    """Conflicto de unicidad, como nombre/username/email duplicado (Router -> 409)."""


class BusinessRuleError(DomainError):
    """Regla de negocio incumplida: stock insuficiente, producto no disponible o repetido, transición inválida (Router -> 400)."""


class ForbiddenError(DomainError):
    """Acceso denegado sobre un recurso ajeno, como PedidoAjeno (Router -> 403)."""


class AuthenticationError(DomainError):
    """Credenciales inválidas o token no válido (Router -> 401)."""


class InactiveUserError(DomainError):
    """Cuenta de usuario desactivada (Router -> 400)."""
