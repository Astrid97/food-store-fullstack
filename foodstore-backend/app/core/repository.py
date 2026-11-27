from typing import Any, Generic, TypeVar

from sqlmodel import Session, SQLModel, select

ModelType = TypeVar("ModelType", bound=SQLModel)


class BaseRepository(Generic[ModelType]):
    """Repositorio base genérico con operaciones CRUD comunes.

    Nunca ejecuta commit() ni rollback(): la transacción la controla el Unit of Work.
    Usa flush() tras agregar un objeto para enviar el INSERT/UPDATE y obtener el id generado.
    """

    def __init__(self, session: Session, model: type[ModelType]) -> None:
        self.session = session
        self.model = model

    def get_by_id(self, entity_id: Any) -> ModelType | None:
        return self.session.get(self.model, entity_id)

    def get_all(self) -> list[ModelType]:
        return list(self.session.exec(select(self.model)).all())

    def add(self, entity: ModelType) -> ModelType:
        self.session.add(entity)
        self.session.flush()
        return entity

    def create(self, entity: ModelType) -> ModelType:
        return self.add(entity)

    def update(self, entity: ModelType) -> ModelType:
        return self.add(entity)

    def delete(self, entity: ModelType) -> None:
        self.session.delete(entity)
        self.session.flush()
