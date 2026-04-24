from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Interaction
from app.db.schemas import InteractionCreate, InteractionUpdate


def create_interaction(db: Session, payload: InteractionCreate) -> Interaction:
    interaction = Interaction(**payload.model_dump())
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return interaction


def update_interaction(db: Session, interaction_id: int, payload: InteractionUpdate) -> Interaction | None:
    interaction = db.get(Interaction, interaction_id)
    if not interaction:
        return None

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(interaction, field, value)

    db.commit()
    db.refresh(interaction)
    return interaction


def get_interactions(db: Session) -> Sequence[Interaction]:
    statement = select(Interaction).order_by(Interaction.date.desc(), Interaction.created_at.desc())
    return db.scalars(statement).all()


def get_interaction_by_id(db: Session, interaction_id: int) -> Interaction | None:
    return db.get(Interaction, interaction_id)

