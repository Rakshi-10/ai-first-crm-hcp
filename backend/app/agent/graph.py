from langgraph.graph import END, StateGraph
from sqlalchemy.orm import Session

from app.agent.state import AgentState
from app.agent.tools import (
    clarify_tool,
    edit_interaction_tool,
    generate_summary_tool,
    get_history_tool,
    log_interaction_tool,
    suggest_next_action_tool,
)
from app.services.groq_client import detect_intent


def build_agent(db: Session):
    graph = StateGraph(AgentState)

    def detect_intent_node(state: AgentState) -> AgentState:
        # The first node classifies the request so LangGraph can route it to the right tool.
        result = detect_intent(state["user_input"])
        return {"intent": result.intent}

    def log_node(state: AgentState) -> AgentState:
        message, data = log_interaction_tool(db, state["user_input"])
        return {"response_message": message, "response_data": data}

    def edit_node(state: AgentState) -> AgentState:
        message, data = edit_interaction_tool(db, state["user_input"])
        return {"response_message": message, "response_data": data}

    def history_node(state: AgentState) -> AgentState:
        message, data = get_history_tool(db)
        return {"response_message": message, "response_data": data}

    def summary_node(state: AgentState) -> AgentState:
        message, data = generate_summary_tool(db)
        return {"response_message": message, "response_data": data}

    def suggestion_node(state: AgentState) -> AgentState:
        message, data = suggest_next_action_tool(db, state["user_input"])
        return {"response_message": message, "response_data": data}

    def clarify_node(state: AgentState) -> AgentState:
        message, data = clarify_tool(db, state["user_input"])
        return {"response_message": message, "response_data": data}

    graph.add_node("intent_detector", detect_intent_node)
    graph.add_node("log_tool", log_node)
    graph.add_node("edit_tool", edit_node)
    graph.add_node("history_tool", history_node)
    graph.add_node("summary_tool", summary_node)
    graph.add_node("suggestion_tool", suggestion_node)
    graph.add_node("clarify_tool", clarify_node)

    graph.set_entry_point("intent_detector")

    graph.add_conditional_edges(
        "intent_detector",
        lambda state: state["intent"],
        {
            "log": "log_tool",
            "edit": "edit_tool",
            "history": "history_tool",
            "summary": "summary_tool",
            "suggestion": "suggestion_tool",
            "clarify": "clarify_tool",
        },
    )

    graph.add_edge("log_tool", END)
    graph.add_edge("edit_tool", END)
    graph.add_edge("history_tool", END)
    graph.add_edge("summary_tool", END)
    graph.add_edge("suggestion_tool", END)
    graph.add_edge("clarify_tool", END)

    return graph.compile()


def run_agent(db: Session, user_input: str) -> AgentState:
    agent = build_agent(db)
    return agent.invoke({"user_input": user_input})
