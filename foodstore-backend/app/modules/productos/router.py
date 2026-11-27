from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status

from app.core.deps import AdminUserDep
from app.modules.categorias.service import CategoriaNoEncontrada

from . import schema
from .service import ProductoNoEncontrado, ProductoService, get_producto_service

router = APIRouter(prefix="/api/v1/productos", tags=["Productos"])

ProductoServiceDep = Annotated[ProductoService, Depends(get_producto_service)]


@router.get(
    "",
    response_model=schema.ProductosPaginados,
    status_code=status.HTTP_200_OK,
)
def listar_productos(
    service: ProductoServiceDep,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None),
    categoria_id: int | None = Query(default=None, gt=0),
    disponible: bool | None = Query(default=None),
):
    return service.listar(
        skip=skip,
        limit=limit,
        search=search,
        categoria_id=categoria_id,
        disponible=disponible,
    )


@router.get(
    "/{id}",
    response_model=schema.ProductoRead,
    status_code=status.HTTP_200_OK,
)
def detalle_producto(
    service: ProductoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.obtener_por_id(id)
    except ProductoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc


@router.post(
    "",
    response_model=schema.ProductoRead,
    status_code=status.HTTP_201_CREATED,
)
def crear_producto(
    producto: schema.ProductoCreate,
    _admin: AdminUserDep,
    service: ProductoServiceDep,
):
    try:
        return service.crear(producto)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc


@router.put(
    "/{id}",
    response_model=schema.ProductoRead,
    status_code=status.HTTP_200_OK,
)
def actualizar_producto(
    producto: schema.ProductoUpdate,
    _admin: AdminUserDep,
    service: ProductoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.actualizar(id, producto)
    except (ProductoNoEncontrado, CategoriaNoEncontrada) as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc


@router.patch(
    "/{id}/stock",
    response_model=schema.ProductoRead,
    status_code=status.HTTP_200_OK,
)
def actualizar_stock_producto(
    datos: schema.ProductoStockUpdate,
    _admin: AdminUserDep,
    service: ProductoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.actualizar_stock(id, datos)
    except ProductoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def eliminar_producto(
    _admin: AdminUserDep,
    service: ProductoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        service.eliminar(id)
    except ProductoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
