from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.agent.graph import run_agent
from app.core.config import get_settings
from app.db.database import Base, engine, get_db
from app.db.schema_sync import sync_interactions_table
from app.db.schemas import (
    AgentResponse,
    ChatRequest,
    InteractionCreate,
    InteractionResponse,
    InteractionUpdate,
    SummaryResponse,
)
from app.services.analytics import build_summary
from app.services.crud import create_interaction, get_interactions, update_interaction


settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Keep setup lightweight for the interview project by creating tables on startup.
    Base.metadata.create_all(bind=engine)
    sync_interactions_table(engine)
    yield


app = FastAPI(
    title="AI-First CRM HCP Module",
    description="Log Interaction Screen APIs with FastAPI, PostgreSQL, Groq, and LangGraph.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/log", response_model=InteractionResponse)
def log_interaction(payload: InteractionCreate, db: Session = Depends(get_db)):
    return create_interaction(db, payload)


@app.post("/log-interaction", response_model=InteractionResponse)
def log_interaction_alias(payload: InteractionCreate, db: Session = Depends(get_db)):
    return create_interaction(db, payload)


@app.put("/edit/{interaction_id}", response_model=InteractionResponse)
def edit_interaction(interaction_id: int, payload: InteractionUpdate, db: Session = Depends(get_db)):
    interaction = update_interaction(db, interaction_id, payload)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@app.get("/history", response_model=list[InteractionResponse])
def history(db: Session = Depends(get_db)):
    return list(get_interactions(db))


@app.get("/summary", response_model=SummaryResponse)
def summary(db: Session = Depends(get_db)):
    return build_summary(list(get_interactions(db)))


@app.post("/agent/chat", response_model=AgentResponse)
def agent_chat(payload: ChatRequest, db: Session = Depends(get_db)):
    try:
        result = run_agent(db, payload.message)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return AgentResponse(
        intent=result["intent"],
        message=result["response_message"],
        data=result.get("response_data"),
    )


@app.post("/chat-interaction", response_model=AgentResponse)
def chat_interaction_alias(payload: ChatRequest, db: Session = Depends(get_db)):
    try:
        result = run_agent(db, payload.message)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return AgentResponse(
        intent=result["intent"],
        message=result["response_message"],
        data=result.get("response_data"),
    )
