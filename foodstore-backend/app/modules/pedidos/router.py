from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status

from app.core.deps import AdminUserDep, CurrentActiveUserDep
from app.modules.productos.service import ProductoNoEncontrado

from . import schema
from .service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoDisponible,
    ProductoRepetido,
    StockInsuficiente,
    TransicionInvalida,
    get_pedido_service,
)

router = APIRouter(prefix="/api/v1/pedidos", tags=["Pedidos"])

PedidoServiceDep = Annotated[PedidoService, Depends(get_pedido_service)]


@router.post(
    "",
    response_model=schema.PedidoRead,
    status_code=status.HTTP_201_CREATED,
)
def crear_pedido(
    pedido: schema.PedidoCreate,
    current_user: CurrentActiveUserDep,
    service: PedidoServiceDep,
):
    try:
        return service.crear(current_user.id, pedido)
    except ProductoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
    except (
        StockInsuficiente,
        ProductoNoDisponible,
        ProductoRepetido,
    ) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail
        ) from exc


@router.get(
    "",
    response_model=schema.PedidosPaginados,
    status_code=status.HTTP_200_OK,
)
def listar_pedidos(
    current_user: CurrentActiveUserDep,
    service: PedidoServiceDep,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    estado: schema.EstadoPedido | None = Query(default=None),
):
    usuario_id = None if current_user.role == "admin" else current_user.id
    return service.listar(
        usuario_id=usuario_id,
        skip=skip,
        limit=limit,
        estado=estado,
    )


@router.get(
    "/resumen",
    response_model=schema.ResumenPedidos,
    status_code=status.HTTP_200_OK,
)
def resumen_pedidos(
    _admin: AdminUserDep,
    service: PedidoServiceDep,
):
    """Indicadores del panel admin. Declarado antes de /{id} para evitar colisión de rutas."""
    return service.obtener_resumen()


@router.get(
    "/{id}",
    response_model=schema.PedidoRead,
    status_code=status.HTTP_200_OK,
)
def detalle_pedido(
    current_user: CurrentActiveUserDep,
    service: PedidoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.obtener_por_id(
            id,
            current_user_id=current_user.id,
            is_admin=current_user.role == "admin",
        )
    except PedidoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
    except PedidoAjeno as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail=exc.detail
        ) from exc


@router.patch(
    "/{id}/estado",
    response_model=schema.PedidoRead,
    status_code=status.HTTP_200_OK,
)
def cambiar_estado_pedido(
    datos: schema.CambioEstado,
    _admin: AdminUserDep,
    service: PedidoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.cambiar_estado(id, datos)
    except PedidoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
    except TransicionInvalida as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail
        ) from exc


@router.patch(
    "/{id}/cancelar",
    response_model=schema.PedidoRead,
    status_code=status.HTTP_200_OK,
)
def cancelar_pedido_propio(
    current_user: CurrentActiveUserDep,
    service: PedidoServiceDep,
    id: int = Path(..., gt=0),
):
    try:
        return service.cancelar_propio(id, current_user_id=current_user.id)
    except PedidoNoEncontrado as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail
        ) from exc
    except PedidoAjeno as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail=exc.detail
        ) from exc
    except TransicionInvalida as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=exc.detail
        ) from exc
