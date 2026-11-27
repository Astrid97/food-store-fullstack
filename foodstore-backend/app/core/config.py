from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración centralizada leída desde variables de entorno (.env).

    Fail-fast: exige SECRET_KEY (mínimo 32 caracteres) y DATABASE_URL (o credenciales POSTGRES_*).
    """

    postgres_user: str = "postgres"
    postgres_password: str | None = None
    postgres_db: str = "foodstore_db"
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    database_url_override: str | None = Field(
        default=None, validation_alias="DATABASE_URL"
    )

    SECRET_KEY: str = Field(min_length=32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    COOKIE_SECURE: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @model_validator(mode="after")
    def validar_credenciales_db(self) -> "Settings":
        if not self.database_url_override and not self.postgres_password:
            raise ValueError(
                "Debe definir DATABASE_URL o POSTGRES_PASSWORD en el archivo .env"
            )
        return self

    @property
    def DATABASE_URL(self) -> str:
        """Devuelve la URL de conexión (compatible con psycopg2-binary y SQLite)."""
        if self.database_url_override:
            return self.database_url_override
        return (
            f"postgresql://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    @property
    def cors_origins(self) -> list[str]:
        """Lista de orígenes permitidos para CORS leídos desde FRONTEND_ORIGIN."""
        return [
            origin.strip()
            for origin in self.FRONTEND_ORIGIN.split(",")
            if origin.strip()
        ]


settings = Settings()  # type: ignore[call-arg]
