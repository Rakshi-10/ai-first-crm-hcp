from datetime import date as dt_date
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class InteractionBase(BaseModel):
    doctor_name: str = Field(..., min_length=1)
    specialty: str | None = None
    product: str = Field(..., min_length=1)
    interaction_type: str | None = None
    interaction_datetime: datetime | None = None
    notes: str = Field(..., min_length=1)
    sentiment: str = Field(..., min_length=1)
    date: dt_date
    follow_up_date: dt_date | None = None
    attachments: list[str] = Field(default_factory=list)


class InteractionCreate(InteractionBase):
    pass


class InteractionUpdate(BaseModel):
    doctor_name: str | None = None
    specialty: str | None = None
    product: str | None = None
    interaction_type: str | None = None
    interaction_datetime: datetime | None = None
    notes: str | None = None
    sentiment: str | None = None
    date: dt_date | None = None
    follow_up_date: dt_date | None = None
    attachments: list[str] | None = None


class InteractionResponse(InteractionBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SummaryResponse(BaseModel):
    total_meetings: int
    sentiments: dict[str, int]
    products: dict[str, int]
    latest_interaction_date: dt_date | None


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


class IntentDetection(BaseModel):
    intent: Literal["log", "edit", "history", "summary", "suggestion", "clarify"]
    reasoning: str


class ExtractedInteraction(BaseModel):
    doctor_name: str = ""
    specialty: str | None = None
    product: str = ""
    interaction_type: str | None = None
    interaction_datetime: datetime | None = None
    notes: str = ""
    sentiment: str = "neutral"
    date: dt_date | None = None
    follow_up_date: dt_date | None = None
    attachments: list[str] = Field(default_factory=list)


class EditInstruction(BaseModel):
    id: int
    doctor_name: str | None = None
    specialty: str | None = None
    product: str | None = None
    interaction_type: str | None = None
    interaction_datetime: datetime | None = None
    notes: str | None = None
    sentiment: str | None = None
    date: dt_date | None = None
    follow_up_date: dt_date | None = None
    attachments: list[str] | None = None


class SuggestionResponse(BaseModel):
    recommendation: str


class AgentResponse(BaseModel):
    intent: str
    message: str
    data: dict[str, Any] | list[Any] | None = None
