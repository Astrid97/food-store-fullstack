from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import create_all_tables
from app.modules.auth.router import router as auth_router
from app.modules.categorias.model import Categoria  # noqa: F401
from app.modules.categorias.router import router as categoria_router
from app.modules.health.router import router as health_router
from app.modules.pedidos.model import DetallePedido, Pedido  # noqa: F401
from app.modules.pedidos.router import router as pedido_router
from app.modules.productos.model import Producto  # noqa: F401
from app.modules.productos.router import router as producto_router
from app.modules.usuarios.model import Usuario  # noqa: F401
from app.modules.usuarios.router import router as usuarios_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_all_tables()
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title="Food Store — API RESTful",
        description="API RESTful del Trabajo Práctico Integrador (Programación IV) con FastAPI, SQLModel, JWT en cookie HttpOnly y Unit of Work.",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(usuarios_router)
    app.include_router(categoria_router)
    app.include_router(producto_router)
    app.include_router(pedido_router)

    return app


app = create_app()
