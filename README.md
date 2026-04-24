# AI-First CRM HCP Module - Log Interaction Screen

## Problem Statement
Traditional CRM systems require medical representatives to manually enter meeting details after visiting doctors or other healthcare professionals (HCPs). This manual process is time-consuming, repetitive, and inefficient. Reps often need to remember multiple meetings and then update the CRM later, which increases effort and the chance of incomplete data.

## Solution
This project provides an AI-first CRM experience where a user can log doctor interactions in two simple ways:

1. A structured interaction form for direct manual entry.
2. A conversational chat panel for natural language interaction.

The backend uses Groq with the `gemma2-9b-it` model plus LangGraph to detect intent, extract structured CRM fields, and route the request to the correct workflow. That means the user can type something like:

`Met Dr. Rao today to discuss CardioX. The meeting was positive and he asked for samples.`

The system converts it into structured CRM data automatically and stores it in PostgreSQL.

## What This Project Demonstrates
- FastAPI backend with PostgreSQL integration
- React frontend with Redux state management
- LangGraph agent orchestration
- Groq LLM integration using `gemma2-9b-it`
- Dual interaction model: form-based and AI chat-based logging
- CRM summary analytics for logged HCP interactions
- Auto-fill from AI chat into the structured interaction form

## Architecture Overview
```text
+------------------------------+
| React Frontend               |
| - Structured Form Panel      |
| - Conversational Chat Panel  |
| - Redux Toolkit Store        |
+--------------+---------------+
               |
               v
+------------------------------+
| FastAPI Backend              |
| - POST /log                  |
| - PUT /edit/{id}             |
| - GET /history               |
| - GET /summary               |
| - POST /agent/chat           |
+--------------+---------------+
               |
               v
+------------------------------+
| LangGraph Agent              |
| - Intent Detection           |
| - Tool Routing               |
+---+-----------+-----------+--+
    |           |           |
    v           v           v
  Log Tool   Edit Tool   Read Tools
    |                           |
    +------------+--------------+
                 |
                 v
+------------------------------+
| PostgreSQL                   |
| interactions table           |
+------------------------------+
                 |
                 v
+------------------------------+
| Groq LLM                     |
| model: gemma2-9b-it          |
+------------------------------+
```

## Tech Stack
- Frontend: React, Redux Toolkit, Vite, Axios
- Backend: FastAPI, SQLAlchemy
- Database: PostgreSQL
- AI Agent: LangGraph
- LLM: Groq `gemma2-9b-it`
- Styling: Tailwind CSS with Google Inter font

## Core Features

### 1. Structured Interaction Form
Medical reps can manually log:
- `doctor_name`
- `product`
- `notes`
- `sentiment`
- `date`

The form submits directly to `POST /log` and is connected to Redux state.

### 2. Conversational Chat Logging
Medical reps can type natural language messages. The backend:
- detects intent
- extracts structured fields
- routes the request through LangGraph
- saves or retrieves data
- returns structured output back to the UI

### 3. AI-to-Form Autofill
When the user logs through chat, the extracted interaction preview can be applied back into the form so the field rep can review and refine it before final submission.

### 4. Interaction History And Summary APIs
The backend supports fetching previously logged interactions and summary analytics through dedicated endpoints and LangGraph tools.

## Database Schema
Table: `interactions`

| Column | Type |
|---|---|
| `id` | primary key |
| `doctor_name` | string |
| `product` | string |
| `notes` | text |
| `sentiment` | string |
| `date` | date |
| `created_at` | timestamp |

## API Endpoints

### Core APIs
- `POST /log` - save a new interaction
- `PUT /edit/{id}` - edit an existing interaction
- `GET /history` - fetch all interactions
- `GET /summary` - fetch summary stats

### AI API
- `POST /agent/chat` - send natural language to the LangGraph agent

Example request:

```json
{
  "message": "Met Dr. Mehta today to discuss CardioX. The meeting was positive and he requested more samples."
}
```

## LangGraph Agent Flow
```text
User Input
   |
   v
Groq Intent Detection
   |
   v
LangGraph Router
   |
   +--> Log Interaction Tool
   +--> Edit Interaction Tool
   +--> Get History Tool
   +--> Generate Summary Tool
   +--> Suggest Next Action Tool
   |
   v
Tool Result
   |
   v
Frontend Response
```

## LangGraph Tools Explanation

### 1. Log Interaction Tool
- Uses Groq to extract `doctor_name`, `product`, `notes`, `sentiment`, and `date`
- Saves the interaction into PostgreSQL
- Returns both the stored record and extracted fields

### 2. Edit Interaction Tool
- Uses Groq to extract the interaction ID and changed values
- Updates the matching PostgreSQL row

### 3. Get History Tool
- Reads all interaction records from the database
- Returns them in reverse chronological order

### 4. Suggest Next Action Tool
- Uses Groq to suggest a useful follow-up
- Example: schedule revisit, send samples, share product literature

### 5. Generate Summary Tool
- Aggregates interaction data
- Returns analytics such as total meetings and sentiment counts

## Project Structure
```text
backend/
  app/
    agent/
      graph.py
      state.py
      tools.py
    core/
      config.py
    db/
      database.py
      models.py
      schemas.py
    services/
      analytics.py
      crud.py
      groq_client.py
    main.py
  requirements.txt
  .env.example

frontend/
  src/
    app/
      store.js
    components/
      AIExtractedCard.jsx
      ChatInterfacePanel.jsx
      CrmHeader.jsx
      InteractionFormCard.jsx
      LogInteractionScreen.jsx
    features/
      crm/
        crmSlice.js
    data/
      mockData.js
    services/
      api.js
    App.jsx
    index.css
    main.jsx
  package.json
  .env.example

docker-compose.yml
README.md
```

## Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL
- Groq API key

### 1. Start PostgreSQL
Use either:
- a local PostgreSQL instance
- or Docker if available

### 2. Configure Backend Environment
Create `backend/.env` from `backend/.env.example`.

Example:

```env
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/ai_crm_hcp
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=gemma2-9b-it
APP_HOST=0.0.0.0
APP_PORT=8000
CORS_ORIGINS=http://localhost:5173
```

### 3. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 4. Run Backend
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 5. Configure Frontend Environment
Create `frontend/.env` from `frontend/.env.example`.

Example:

```env
VITE_API_BASE_URL=http://localhost:8000
```

### 6. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 7. Run Frontend
```bash
cd frontend
npm run dev
```

## Quick Run Commands

### Terminal 1
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Terminal 2
```bash
cd frontend
npm install
npm run dev
```

## Application URLs
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- API Docs: `http://localhost:8000/docs`

## Sample Chat Prompts
- `Log an interaction with Dr. Shah for CardioX. The discussion was positive and he requested brochures.`
- `Edit interaction 2 and change the sentiment to neutral.`
- `Show me the full interaction history.`
- `Give me a summary of meetings so far.`
- `What should I do next after my last cardiology meeting?`

## Interview Explanation
If you need to explain this in an interview, you can say:

`This is an AI-first CRM module for medical reps. Instead of forcing users to manually fill in every field after meeting a doctor, the system lets them either use a standard form or simply describe the interaction in natural language. Groq handles intent detection and field extraction, LangGraph routes the request to the right business tool, FastAPI exposes the APIs, and PostgreSQL stores the interaction history.`

## Notes
- The structured form is connected to Redux state and saves through the FastAPI backend.
- The chat panel calls the LangGraph + Groq backend and returns extracted interaction data.
- AI extracted data can be applied back into the form to demonstrate an AI-first workflow.
- Chat mode requires a valid Groq API key.
- Table creation is handled automatically on backend startup.

## Suggested Demo Flow
1. Open the app and show the structured form panel on the left and chat panel on the right.
2. Log one interaction manually using the form.
3. Send a natural language message in the chat panel.
4. Show the AI extracted preview card.
5. Apply the AI preview back to the form.
6. Ask for history or a summary using chat.

This sequence clearly demonstrates frontend, backend, database, LLM extraction, and LangGraph orchestration in one walkthrough.
