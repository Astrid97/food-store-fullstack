from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status

from app.core.deps import AdminUserDep

from . import schema
from .service import (
    CategoriaNoEncontrada,
    CategoriaService,
    NombreDuplicado,
    get_categoria_service,
)

router = APIRouter(prefix="/api/v1/categorias", tags=["Categorías"])

CategoriaServiceDep = Annotated[CategoriaService, Depends(get_categoria_service)]


@router.get(
    "",
    response_model=list[schema.CategoriaRead],
    status_code=status.HTTP_200_OK,
)
def listar_categorias(
    service: CategoriaServiceDep,
    search: str | None = Query(default=None),
):
    return service.listar(search=search)


@router.get(
    "/{id}",
    response_model=schema.CategoriaRead,
    status_code=status.HTTP_200_OK,
)
def detalle_categoria(
    service: CategoriaServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.obtener_por_id(id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc


@router.post(
    "",
    response_model=schema.CategoriaRead,
    status_code=status.HTTP_201_CREATED,
)
def crear_categoria(
    categoria: schema.CategoriaCreate,
    _admin: AdminUserDep,
    service: CategoriaServiceDep,
):
    try:
        return service.crear(categoria)
    except NombreDuplicado as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=exc.detail
        ) from exc


@router.put(
    "/{id}",
    response_model=schema.CategoriaRead,
    status_code=status.HTTP_200_OK,
)
def actualizar_categoria(
    categoria: schema.CategoriaUpdate,
    _admin: AdminUserDep,
    service: CategoriaServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.actualizar(id, categoria)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
    except NombreDuplicado as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=exc.detail
        ) from exc


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def eliminar_categoria(
    _admin: AdminUserDep,
    service: CategoriaServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        service.eliminar(id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
