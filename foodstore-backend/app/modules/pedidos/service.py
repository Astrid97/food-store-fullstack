from datetime import UTC, datetime

from app.core.database import session_factory
from app.core.exceptions import (
    BusinessRuleError,
    ForbiddenError,
    NotFoundError,
)
from app.modules.productos.service import ProductoNoEncontrado

from .model import DetallePedido, Pedido
from .schema import (
    CambioEstado,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from .unit_of_work import PedidoUnitOfWork


class PedidoNoEncontrado(NotFoundError):
    """El pedido solicitado no existe."""


class PedidoAjeno(ForbiddenError):
    """El usuario intentó acceder o cancelar un pedido que no le pertenece."""


class StockInsuficiente(BusinessRuleError):
    """No hay stock suficiente para cubrir la cantidad solicitada."""


class ProductoNoDisponible(BusinessRuleError):
    """El producto no está disponible para la venta."""


class ProductoRepetido(BusinessRuleError):
    """Un mismo producto aparece más de una vez en los ítems del pedido."""


class TransicionInvalida(BusinessRuleError):
    """El cambio de estado no está permitido por la máquina de estados."""


# RN-02: Máquina de estados del pedido (ENTREGADO y CANCELADO son terminales)
TRANSICIONES_VALIDAS: dict[str, set[str]] = {
    "PENDIENTE": {"EN_PREPARACION", "CANCELADO"},
    "EN_PREPARACION": {"ENTREGADO", "CANCELADO"},
    "ENTREGADO": set(),
    "CANCELADO": set(),
}


class PedidoService:
    def __init__(self, uow: PedidoUnitOfWork) -> None:
        self.uow = uow

    def _restituir_stock(self, uow: PedidoUnitOfWork, pedido: Pedido) -> None:
        """RN-03: Devuelve al stock la cantidad de cada línea dentro de la misma transacción."""
        for item in pedido.items:
            producto = uow.productos.get_by_id(item.producto_id)
            if producto is not None:
                producto.stock += item.cantidad
                uow.productos.add(producto)

    def crear(self, usuario_id: int, data: PedidoCreate) -> PedidoRead:
        """RN-01, RN-05, RN-06: Crea el pedido y descuenta stock en una única transacción."""
        with self.uow as uow:
            vistos: set[int] = set()
            for item in data.items:
                if item.producto_id in vistos:
                    raise ProductoRepetido(
                        f"El producto {item.producto_id} está repetido en el pedido"
                    )
                vistos.add(item.producto_id)

            ahora = datetime.now(UTC)
            pedido = uow.pedidos.add(
                Pedido(
                    usuario_id=usuario_id,
                    estado="PENDIENTE",
                    forma_pago=data.forma_pago,
                    direccion_entrega=data.direccion_entrega,
                    notas=data.notas,
                    total=0.0,
                    created_at=ahora,
                    updated_at=ahora,
                )
            )

            total = 0.0
            for item in data.items:
                producto = uow.productos.get_active_by_id(item.producto_id)
                if producto is None:
                    raise ProductoNoEncontrado(
                        f"Producto {item.producto_id} no encontrado o inactivo"
                    )

                if not producto.disponible:
                    raise ProductoNoDisponible(
                        f"El producto '{producto.nombre}' no está disponible"
                    )

                if producto.stock < item.cantidad:
                    raise StockInsuficiente(
                        f"Stock insuficiente para '{producto.nombre}' "
                        f"(disponible: {producto.stock}, solicitado: {item.cantidad})"
                    )

                producto.stock -= item.cantidad
                uow.productos.add(producto)

                subtotal = round(producto.precio_base * item.cantidad, 2)
                uow.pedidos.add_detalle(
                    DetallePedido(
                        pedido_id=pedido.id,  # type: ignore[arg-type]
                        producto_id=producto.id,  # type: ignore[arg-type]
                        cantidad=item.cantidad,
                        nombre_producto=producto.nombre,
                        precio_unitario=producto.precio_base,
                        subtotal=subtotal,
                    )
                )
                total += subtotal

            pedido.total = round(total, 2)
            uow.pedidos.add(pedido)

            pedido_completo = uow.pedidos.get_by_id_with_items(pedido.id)  # type: ignore[arg-type]
            return PedidoRead.model_validate(pedido_completo)

    def listar(
        self,
        *,
        usuario_id: int | None,
        skip: int = 0,
        limit: int = 20,
        estado: str | None = None,
    ) -> PedidosPaginados:
        with self.uow as uow:
            total, items = uow.pedidos.list_by_usuario(
                usuario_id=usuario_id,
                skip=skip,
                limit=limit,
                estado=estado,
            )
            return PedidosPaginados(
                total=total,
                items=[PedidoRead.model_validate(p) for p in items],
            )

    def obtener_por_id(
        self, pedido_id: int, current_user_id: int, is_admin: bool
    ) -> PedidoRead:
        """RN-04: El cliente solo ve sus propios pedidos; admin ve todos."""
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id_with_items(pedido_id)
            if pedido is None:
                raise PedidoNoEncontrado("Pedido no encontrado")

            if not is_admin and pedido.usuario_id != current_user_id:
                raise PedidoAjeno("No tenés permisos para ver este pedido")

            return PedidoRead.model_validate(pedido)

    def cambiar_estado(self, pedido_id: int, data: CambioEstado) -> PedidoRead:
        """RN-02 y RN-03: Solo admin avanza o cancela según TRANSICIONES_VALIDAS."""
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id_with_items(pedido_id)
            if pedido is None:
                raise PedidoNoEncontrado("Pedido no encontrado")

            permitidos = TRANSICIONES_VALIDAS.get(pedido.estado, set())
            if data.estado not in permitidos:
                raise TransicionInvalida(
                    f"No se puede pasar un pedido de '{pedido.estado}' a '{data.estado}'"
                )

            if data.estado == "CANCELADO":
                self._restituir_stock(uow, pedido)

            pedido.estado = data.estado
            pedido.updated_at = datetime.now(UTC)
            uow.pedidos.add(pedido)
            return PedidoRead.model_validate(pedido)

    def cancelar_propio(self, pedido_id: int, current_user_id: int) -> PedidoRead:
        """RN-03 y RN-04: El dueño cancela su pedido solo en PENDIENTE y se restituye el stock."""
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id_with_items(pedido_id)
            if pedido is None:
                raise PedidoNoEncontrado("Pedido no encontrado")

            if pedido.usuario_id != current_user_id:
                raise PedidoAjeno("No tenés permisos para cancelar este pedido")

            if pedido.estado != "PENDIENTE":
                raise TransicionInvalida(
                    "Solo podés cancelar un pedido mientras está en estado PENDIENTE"
                )

            self._restituir_stock(uow, pedido)
            pedido.estado = "CANCELADO"
            pedido.updated_at = datetime.now(UTC)
            uow.pedidos.add(pedido)
            return PedidoRead.model_validate(pedido)

    def obtener_resumen(self) -> ResumenPedidos:
        """Indicadores del panel de administración."""
        with self.uow as uow:
            conteos = uow.pedidos.count_by_estado()
            ahora = datetime.now(UTC)
            inicio_dia = ahora.replace(hour=0, minute=0, second=0, microsecond=0)
            pedidos_hoy = uow.pedidos.count_desde(inicio_dia)
            ingresos_entregados = uow.pedidos.sum_ingresos_entregados()

            return ResumenPedidos(
                pendientes=conteos.get("PENDIENTE", 0),
                en_preparacion=conteos.get("EN_PREPARACION", 0),
                entregados=conteos.get("ENTREGADO", 0),
                cancelados=conteos.get("CANCELADO", 0),
                pedidos_hoy=pedidos_hoy,
                ingresos_entregados=round(ingresos_entregados, 2),
            )


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork(session_factory))
