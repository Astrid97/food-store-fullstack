"""Script idempotente para poblar datos iniciales de Food Store (TPI).

Uso (desde foodstore-backend/ con el venv activado):
    python -m app.db.seed
"""

from datetime import UTC, datetime

from sqlmodel import Session, select

from app.core.database import create_all_tables, engine
from app.core.security import hash_password
from app.modules.categorias.model import Categoria
from app.modules.pedidos.model import DetallePedido, Pedido  # noqa: F401
from app.modules.productos.model import Producto
from app.modules.usuarios.model import Usuario


def seed_usuarios(session: Session) -> None:
    usuarios_iniciales = [
        (
            "admin",
            "Administrador Food Store",
            "admin@foodstore.com",
            "Admin1234!",
            "admin",
        ),
        (
            "cliente",
            "Juan Cliente",
            "cliente@foodstore.com",
            "Cliente1234!",
            "user",
        ),
    ]
    ahora = datetime.now(UTC)

    for username, full_name, email, password, role in usuarios_iniciales:
        existente = session.exec(
            select(Usuario).where(Usuario.username == username)
        ).first()
        if existente is None:
            session.add(
                Usuario(
                    username=username,
                    full_name=full_name,
                    email=email,
                    hashed_password=hash_password(password),
                    role=role,
                    disabled=False,
                    created_at=ahora,
                )
            )


def seed_categorias(session: Session) -> dict[str, Categoria]:
    categorias_iniciales = [
        (
            "Pizzas",
            "Pizzas artesanales al molde y a la piedra con ingredientes frescos.",
        ),
        (
            "Hamburguesas",
            "Hamburguesas caseras en pan brioche acompañadas con papas fritas.",
        ),
        (
            "Empanadas",
            "Empanadas criollas al horno de barro o fritas, ideales para compartir.",
        ),
        (
            "Bebidas",
            "Gaseosas, aguas saborizadas y cervezas artesanales bien frías.",
        ),
    ]

    categorias_map: dict[str, Categoria] = {}
    for nombre, descripcion in categorias_iniciales:
        categoria = session.exec(
            select(Categoria).where(Categoria.nombre == nombre)
        ).first()
        if categoria is None:
            categoria = Categoria(
                nombre=nombre,
                descripcion=descripcion,
                activo=True,
            )
            session.add(categoria)
            session.flush()
        categorias_map[nombre] = categoria

    return categorias_map


def seed_productos(session: Session, categorias_map: dict[str, Categoria]) -> None:
    productos_iniciales = [
        (
            "Pizzas",
            "Grande de Muzzarella",
            "Salsa de tomate casera, abundante muzzarella, orégano y aceitunas verdes.",
            12500.0,
            "/img/productos/pizza-muzzarella.jpg",
            20,
        ),
        (
            "Pizzas",
            "Pizza Napolitana",
            "Muzzarella, rodajas de tomate fresco, ajo picado y albahaca.",
            14200.0,
            "/img/productos/pizza-napolitana.jpg",
            15,
        ),
        (
            "Pizzas",
            "Pizza Fugazzeta Rellena",
            "Doble masa rellena de muzzarella cubierta con cebolla caramelizada.",
            15800.0,
            "/img/productos/pizza-fugazzeta.jpg",
            12,
        ),
        (
            "Hamburguesas",
            "Hamburguesa Clásica Doble",
            "Doble medallón smash 120g, lechuga, tomate, cheddar y salsa de la casa.",
            11900.0,
            "/img/productos/hamburguesa-clasica.jpg",
            18,
        ),
        (
            "Hamburguesas",
            "Hamburguesa Cheddar & Bacon",
            "Doble carne, panceta crocante, doble cheddar y cebolla crispy en pan brioche.",
            13500.0,
            "/img/productos/hamburguesa-bacon.jpg",
            14,
        ),
        (
            "Hamburguesas",
            "Hamburguesa Veggie",
            "Medallón de lentejas y hongos, queso provoleta, rúcula y tomates secos.",
            11200.0,
            "/img/productos/hamburguesa-veggie.jpg",
            10,
        ),
        (
            "Empanadas",
            "Docena de Empanadas de Carne",
            "Carne cortada a cuchillo, huevo duro, aceitunas y comino al horno.",
            16500.0,
            "/img/productos/empanadas-carne.jpg",
            25,
        ),
        (
            "Empanadas",
            "Media Docena Jamón y Queso",
            "Seis empanadas rellenas con jamón cocido natural y queso cremoso.",
            8900.0,
            "/img/productos/empanadas-jyq.jpg",
            30,
        ),
        (
            "Bebidas",
            "Coca-Cola 1.5L",
            "Gaseosa sabor cola en botella familiar de 1.5 litros bien fría.",
            4200.0,
            "/img/productos/coca-cola.jpg",
            40,
        ),
        (
            "Bebidas",
            "Cerveza Artesanal IPA 473ml",
            "Lata de cerveza artesanal estilo India Pale Ale con notas cítricas.",
            5500.0,
            "/img/productos/cerveza-ipa.jpg",
            24,
        ),
    ]

    for (
        categoria_nombre,
        nombre,
        descripcion,
        precio_base,
        imagen_url,
        stock,
    ) in productos_iniciales:
        existente = session.exec(
            select(Producto).where(Producto.nombre == nombre)
        ).first()
        if existente is None:
            categoria = categorias_map[categoria_nombre]
            session.add(
                Producto(
                    categoria_id=categoria.id,  # type: ignore[arg-type]
                    nombre=nombre,
                    descripcion=descripcion,
                    precio_base=precio_base,
                    imagen_url=imagen_url,
                    stock=stock,
                    disponible=True,
                    activo=True,
                )
            )


def run_seed() -> None:
    create_all_tables()
    with Session(engine) as session:
        seed_usuarios(session)
        categorias_map = seed_categorias(session)
        seed_productos(session, categorias_map)
        session.commit()
    print(
        "Seed ejecutado correctamente: usuarios (admin/cliente), 4 categorías y 10 productos con stock."
    )


if __name__ == "__main__":
    run_seed()
