from typing import Any, Literal, TypedDict


class AgentState(TypedDict, total=False):
    user_input: str
    intent: Literal["log", "edit", "history", "summary", "suggestion", "clarify"]
    response_message: str
    response_data: dict[str, Any] | list[Any] | None
