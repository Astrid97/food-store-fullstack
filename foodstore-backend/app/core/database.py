from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings

connect_args = (
    {"check_same_thread": False}
    if settings.DATABASE_URL.startswith("sqlite")
    else {}
)

# Motor SQLModel / SQLAlchemy (PostgreSQL con psycopg2-binary o SQLite en desarrollo)
engine = create_engine(settings.DATABASE_URL, echo=False, connect_args=connect_args)


def session_factory() -> Session:
    """Fábrica de sesiones para el patrón Unit of Work.

    expire_on_commit=False evita DetachedInstanceError al serializar schemas.
    """
    return Session(engine, expire_on_commit=False)


def create_all_tables() -> None:
    """Crea todas las tablas declaradas con SQLModel (table=True) si no existen."""
    SQLModel.metadata.create_all(engine)
