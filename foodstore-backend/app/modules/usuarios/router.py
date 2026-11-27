from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, status

from app.core.deps import AdminUserDep
from app.core.exceptions import BusinessRuleError, NotFoundError

from . import schema
from .service import UsuarioService, get_usuario_service

router = APIRouter(
    prefix="/api/v1/admin/usuarios",
    tags=["Administración - Usuarios"],
)

UsuarioServiceDep = Annotated[UsuarioService, Depends(get_usuario_service)]


@router.get(
    "",
    response_model=list[schema.UserPublic],
    status_code=status.HTTP_200_OK,
)
def listar_usuarios(
    _admin: AdminUserDep,
    service: UsuarioServiceDep,
):
    return service.listar_todos()


@router.post(
    "/{id}/activar",
    response_model=schema.UserPublic,
    status_code=status.HTTP_200_OK,
)
def activar_usuario(
    _admin: AdminUserDep,
    service: UsuarioServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.activar(id)
    except NotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc


@router.post(
    "/{id}/desactivar",
    response_model=schema.UserPublic,
    status_code=status.HTTP_200_OK,
)
def desactivar_usuario(
    admin_user: AdminUserDep,
    service: UsuarioServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.desactivar(id, current_admin_id=admin_user.id)
    except BusinessRuleError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail
        ) from exc
    except NotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
