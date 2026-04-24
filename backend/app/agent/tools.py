from datetime import date

from sqlalchemy.orm import Session

from app.db.schemas import InteractionCreate, InteractionUpdate
from app.services.analytics import build_summary
from app.services.crud import create_interaction, get_interaction_by_id, get_interactions, update_interaction
from app.services.groq_client import extract_edit_instruction, extract_interaction_data, generate_next_action


def _serialize_interaction(interaction) -> dict:
    return {
        "id": interaction.id,
        "doctor_name": interaction.doctor_name,
        "specialty": interaction.specialty,
        "product": interaction.product,
        "interaction_type": interaction.interaction_type,
        "interaction_datetime": interaction.interaction_datetime.isoformat()
        if interaction.interaction_datetime
        else None,
        "notes": interaction.notes,
        "sentiment": interaction.sentiment,
        "date": interaction.date.isoformat(),
        "follow_up_date": interaction.follow_up_date.isoformat() if interaction.follow_up_date else None,
        "attachments": interaction.attachments or [],
        "created_at": interaction.created_at.isoformat(),
    }


def _needs_clarification(user_input: str, extracted) -> bool:
    text = user_input.strip().lower()
    if text in {"hi", "hello", "hey", "hii", "yo", "help"} or len(text) < 8:
        return True
    missing_doctor = not extracted.doctor_name or extracted.doctor_name == "Unknown Doctor"
    missing_product = not extracted.product or extracted.product == "Unknown Product"
    missing_context = len(user_input.strip().split()) < 4
    return missing_context or (missing_doctor and missing_product)


def log_interaction_tool(db: Session, user_input: str) -> tuple[str, dict]:
    extracted = extract_interaction_data(user_input)
    if _needs_clarification(user_input, extracted):
        return (
            "Please describe the HCP interaction with the doctor name, product discussed, and what happened in the meeting.",
            {"requires_clarification": True},
        )

    payload = InteractionCreate(
        doctor_name=extracted.doctor_name or "Unknown Doctor",
        specialty=extracted.specialty,
        product=extracted.product or "Unknown Product",
        interaction_type=extracted.interaction_type or "Visit",
        interaction_datetime=extracted.interaction_datetime,
        notes=extracted.notes or user_input,
        sentiment=extracted.sentiment,
        date=extracted.date or date.today(),
        follow_up_date=extracted.follow_up_date,
        attachments=extracted.attachments,
    )
    interaction = create_interaction(db, payload)
    display_name = interaction.doctor_name
    if display_name and not display_name.lower().startswith("dr."):
        display_name = f"Dr. {display_name}"
    return (
        f"Interaction logged successfully for {display_name}.",
        {
            "interaction": _serialize_interaction(interaction),
            "extracted_fields": {
                "doctor_name": payload.doctor_name,
                "specialty": payload.specialty,
                "product": payload.product,
                "interaction_type": payload.interaction_type,
                "interaction_datetime": payload.interaction_datetime.isoformat()
                if payload.interaction_datetime
                else None,
                "notes": payload.notes,
                "sentiment": payload.sentiment,
                "date": payload.date.isoformat(),
                "follow_up_date": payload.follow_up_date.isoformat()
                if payload.follow_up_date
                else None,
                "attachments": payload.attachments,
            },
        },
    )


def edit_interaction_tool(db: Session, user_input: str) -> tuple[str, dict]:
    instruction = extract_edit_instruction(user_input)
    existing = get_interaction_by_id(db, instruction.id)
    if not existing:
        return (f"Interaction with id {instruction.id} was not found.", {"interaction": None})

    payload = InteractionUpdate(**instruction.model_dump(exclude={"id"}, exclude_none=True))
    interaction = update_interaction(db, instruction.id, payload)
    return (
        f"Interaction {interaction.id} updated successfully.",
        {"interaction": _serialize_interaction(interaction)},
    )


def get_history_tool(db: Session) -> tuple[str, list[dict]]:
    interactions = get_interactions(db)
    data = [
        _serialize_interaction(item)
        for item in interactions
    ]
    return ("Fetched interaction history successfully.", data)


def generate_summary_tool(db: Session) -> tuple[str, dict]:
    interactions = list(get_interactions(db))
    summary = build_summary(interactions)
    return ("Generated interaction summary successfully.", summary)


def suggest_next_action_tool(db: Session, user_input: str) -> tuple[str, dict]:
    latest = list(get_interactions(db))[:5]
    context = "\n".join(
        f"Dr. {item.doctor_name}, product {item.product}, sentiment {item.sentiment}, date {item.date.isoformat()}"
        for item in latest
    ) or "No prior interactions available."
    suggestion = generate_next_action(user_input, context)
    return ("Suggested next action successfully.", {"recommendation": suggestion.recommendation})


def clarify_tool(_: Session, __: str) -> tuple[str, dict]:
    return (
        "Please share the doctor name, product discussed, and a short meeting summary so I can log the interaction correctly.",
        {"requires_clarification": True},
    )
