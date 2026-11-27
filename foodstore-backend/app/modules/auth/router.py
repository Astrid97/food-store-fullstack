from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.config import settings
from app.core.deps import CurrentActiveUserDep
from app.core.exceptions import (
    AuthenticationError,
    ConflictError,
    InactiveUserError,
)
from app.modules.usuarios.schema import UserCreate, UserPublic

from . import schema
from .service import AuthService, get_auth_service

router = APIRouter(prefix="/api/v1/auth", tags=["Autenticación"])

AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]


@router.post(
    "/register",
    response_model=UserPublic,
    status_code=status.HTTP_201_CREATED,
)
def registrar_usuario(
    datos: UserCreate,
    service: AuthServiceDep,
):
    try:
        return service.registrar(datos)
    except ConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=exc.detail
        ) from exc


@router.post(
    "/token",
    response_model=schema.AuthMessage,
    status_code=status.HTTP_200_OK,
)
def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: AuthServiceDep,
    response: Response,
):
    """Login OAuth2 Password Flow: emite JWT en cookie HttpOnly `access_token`."""
    try:
        access_token = service.autenticar(form_data.username, form_data.password)
    except AuthenticationError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=exc.detail,
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except InactiveUserError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=exc.detail,
        ) from exc

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
    )
    return schema.AuthMessage(message="Login exitoso")


@router.post(
    "/logout",
    response_model=schema.AuthMessage,
    status_code=status.HTTP_200_OK,
)
def logout(response: Response):
    response.delete_cookie(
        key="access_token",
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
    )
    return schema.AuthMessage(message="Sesión cerrada correctamente")


@router.get(
    "/me",
    response_model=UserPublic,
    status_code=status.HTTP_200_OK,
)
def obtener_mi_perfil(current_user: CurrentActiveUserDep):
    return current_user
