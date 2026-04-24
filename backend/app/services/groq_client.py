import re
from datetime import date, datetime, timedelta

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq

from app.core.config import get_settings
from app.db.schemas import EditInstruction, ExtractedInteraction, IntentDetection, SuggestionResponse


settings = get_settings()


class LlmUnavailableError(ValueError):
    pass


def get_llm() -> ChatGroq:
    if not settings.groq_api_key:
        raise LlmUnavailableError(
            "GROQ_API_KEY is not configured. Add it in backend/.env before using Chat Mode."
        )

    return ChatGroq(
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        temperature=0,
    )


def _normalize_text(message: str) -> str:
    return re.sub(r"\s+", " ", message.strip())


def _infer_intent(message: str) -> IntentDetection:
    text = message.lower().strip()
    greeting_only = {
        "hi",
        "hello",
        "hey",
        "hii",
        "yo",
        "help",
        "start",
        "ok",
        "okay",
    }
    if text in greeting_only or len(text) < 8:
        intent = "clarify"
    elif not re.search(r"\bdr\.?\b|\bdoctor\b|\bmeeting\b|\bmet\b|\bvisit\b|\bcall\b|\bproduct\b|\bdiscuss", text):
        intent = "clarify"
    elif any(keyword in text for keyword in ("summary", "analytics", "insights", "dashboard")):
        intent = "summary"
    elif any(keyword in text for keyword in ("history", "show all", "list all", "previous interaction")):
        intent = "history"
    elif any(keyword in text for keyword in ("next action", "follow up", "follow-up", "what should i do next")):
        intent = "suggestion"
    elif any(keyword in text for keyword in ("edit ", "update ", "change ", "modify ")):
        intent = "edit"
    else:
        intent = "log"

    return IntentDetection(intent=intent, reasoning="Fallback intent detection used because the LLM was unavailable.")


def _extract_date(message: str) -> tuple[date | None, datetime | None]:
    text = message.lower()
    today = date.today()
    if "today" in text:
        return today, datetime.combine(today, datetime.min.time()).replace(hour=10)
    if "yesterday" in text:
        resolved = today - timedelta(days=1)
        return resolved, datetime.combine(resolved, datetime.min.time()).replace(hour=10)

    iso_match = re.search(r"\b(20\d{2}-\d{2}-\d{2})\b", message)
    if iso_match:
        resolved = date.fromisoformat(iso_match.group(1))
        return resolved, datetime.combine(resolved, datetime.min.time()).replace(hour=10)

    return today, datetime.combine(today, datetime.min.time()).replace(hour=10)


def _extract_doctor_name(message: str) -> str:
    match = re.search(r"\b(?:dr\.?|doctor)\s+([A-Z][a-zA-Z]+)\b", message, re.IGNORECASE)
    if match:
        return f"Dr. {match.group(1).title()}"
    return "Unknown Doctor"


def _extract_product(message: str) -> str:
    patterns = [
        r"\bdiscuss(?:ed|ing)?\s+([A-Z][\w-]+)\b",
        r"\bfor\s+([A-Z][\w-]+)\b",
        r"\babout\s+([A-Z][\w-]+)\b",
    ]
    for pattern in patterns:
        match = re.search(pattern, message)
        if match:
            return match.group(1)
    return "Unknown Product"


def _extract_sentiment(message: str) -> str:
    text = message.lower()
    if any(word in text for word in ("positive", "good", "great", "interested", "supportive")):
        return "positive"
    if any(word in text for word in ("negative", "bad", "concerned", "rejected", "declined")):
        return "negative"
    return "neutral"


def _fallback_extract_interaction_data(message: str) -> ExtractedInteraction:
    resolved_date, interaction_datetime = _extract_date(message)
    return ExtractedInteraction(
        doctor_name=_extract_doctor_name(message),
        specialty=None,
        product=_extract_product(message),
        interaction_type="Visit",
        interaction_datetime=interaction_datetime,
        notes=_normalize_text(message),
        sentiment=_extract_sentiment(message),
        date=resolved_date,
        follow_up_date=resolved_date + timedelta(days=7) if resolved_date else None,
        attachments=[],
    )


def _fallback_extract_edit_instruction(message: str) -> EditInstruction:
    id_match = re.search(r"\b(?:interaction|record)?\s*(\d+)\b", message.lower())
    if not id_match:
        raise ValueError("Could not identify which interaction to edit. Please include the interaction id.")

    payload: dict = {"id": int(id_match.group(1))}
    sentiment_match = re.search(r"\bsentiment\s+to\s+([a-zA-Z]+)\b", message.lower())
    if sentiment_match:
        payload["sentiment"] = sentiment_match.group(1)

    doctor_match = re.search(r"\bdoctor_name\s+to\s+([A-Za-z .]+)\b", message)
    if doctor_match:
        payload["doctor_name"] = doctor_match.group(1).strip()

    product_match = re.search(r"\bproduct\s+to\s+([A-Za-z0-9 -]+)\b", message)
    if product_match:
        payload["product"] = product_match.group(1).strip()

    return EditInstruction(**payload)


def _fallback_generate_next_action(message: str, interaction_context: str) -> SuggestionResponse:
    text = f"{message} {interaction_context}".lower()
    if "sample" in text:
        recommendation = "Schedule a follow-up and send the requested samples within the next 2 business days."
    elif "brochure" in text or "literature" in text:
        recommendation = "Share the promised product literature today and set a reminder to confirm receipt."
    else:
        recommendation = "Plan a follow-up touchpoint next week and capture any pending doctor requests."

    return SuggestionResponse(recommendation=recommendation)


def detect_intent(message: str) -> IntentDetection:
    try:
        llm = get_llm().with_structured_output(IntentDetection)
        return llm.invoke(
            [
                SystemMessage(
                    content=(
                        "You detect CRM intents. Choose exactly one intent from: "
                        "log, edit, history, summary, suggestion, clarify. "
                        "Use log for new interaction capture, edit for record updates, "
                        "history for listing prior interactions, summary for analytics, "
                        "suggestion for next-best action or follow-up guidance, "
                        "and clarify when the user message is only a greeting, too vague, or missing interaction details."
                    )
                ),
                HumanMessage(content=message),
            ]
        )
    except Exception:
        return _infer_intent(message)


def extract_interaction_data(message: str) -> ExtractedInteraction:
    try:
        llm = get_llm().with_structured_output(ExtractedInteraction)
        today = date.today().isoformat()
        return llm.invoke(
            [
                SystemMessage(
                    content=(
                        "Extract structured CRM interaction fields from the message. "
                        f"If the date is not provided, use {today}. "
                        "Keep sentiment concise, like positive, neutral, or negative. "
                        "If notes are not explicitly stated, create a concise CRM-ready summary."
                    )
                ),
                HumanMessage(content=message),
            ]
        )
    except Exception:
        return _fallback_extract_interaction_data(message)


def extract_edit_instruction(message: str) -> EditInstruction:
    try:
        llm = get_llm().with_structured_output(EditInstruction)
        return llm.invoke(
            [
                SystemMessage(
                    content=(
                        "Extract the interaction id and any updated fields from the user's CRM edit request. "
                        "Only include fields the user wants to change. "
                        "The interaction id is mandatory."
                    )
                ),
                HumanMessage(content=message),
            ]
        )
    except Exception:
        return _fallback_extract_edit_instruction(message)


def generate_next_action(message: str, interaction_context: str) -> SuggestionResponse:
    try:
        llm = get_llm().with_structured_output(SuggestionResponse)
        return llm.invoke(
            [
                SystemMessage(
                    content=(
                        "You are an assistant for medical representatives. Suggest one practical next action "
                        "after an HCP interaction based on the context. Keep it specific and actionable."
                    )
                ),
                HumanMessage(content=f"User request: {message}\nContext: {interaction_context}"),
            ]
        )
    except Exception:
        return _fallback_generate_next_action(message, interaction_context)
