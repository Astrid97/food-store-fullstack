from fastapi import APIRouter

router = APIRouter(tags=["Estado"])


@router.get("/")
def root():
    """Endpoint raíz para verificar que la API está corriendo correctamente."""
    return {
        "estado": "activo",
        "mensaje": "Food Store API — Catálogo de Productos funcionando correctamente",
        "documentacion": "/docs",
    }


@router.get("/health")
def health_check():
    """Endpoint estándar de Health Check."""
    return {"status": "ok"}
