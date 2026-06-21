# ObserveCall.AI - Fullstack Challenge

ObserveCall.AI is a sophisticated Contact Center Quality Assurance (QA) tool. It provides a visual dashboard to analyze customer support calls, highlighting key conversational moments and generating AI-powered coaching insights for agents.

---

## 🎯 Problem Statement

Customer support centers handle thousands of calls per day, making it impossible for human QA teams to review every transcript. Contact centers need automated systems to surface critical moments in conversations.

**The goal of this application is to automatically:**
1. Ingest raw call transcripts.
2. Detect specific conversational rules (e.g., Escalation Signals, Empathy Statements, Dead Air, Long Monologues).
3. Generate high-level call metrics (Talk Ratio, Empathy Score, Sentiment Arc).
4. Provide actionable, AI-powered coaching insights for the agent.
5. Display everything in an intuitive, visual web interface.

---

## 🏗️ Architecture

The application is built on a modern, decoupled architecture:

### Frontend
- **Framework**: React (Vite)
- **Styling**: Vanilla CSS (CSS Modules)
- **Icons**: Lucide React
- **Architecture**: Single Page Application (SPA) communicating with the backend via REST APIs.

### Backend
- **Framework**: Python + FastAPI
- **Data Validation**: Pydantic
- **AI Integration**: Google Gemini 2.5 Flash API
- **Storage**: In-memory database (for simplicity during development)

### Pipeline Flow
When a call is ingested, the backend executes a highly optimized pipeline:
1. **Validation & Sanitization**: Validates JSON via Pydantic and sanitizes inputs.
2. **PII Redaction**: Permanently strips Credit Cards, SSNs, Emails, and Phone Numbers before any processing.
3. **Hybrid Moment Detection**: 
   - Uses deterministic logic (Regex + Timestamps) to find explicit moments like dead air and monologues.
   - Leverages **Google Gemini 2.5** to contextually verify ambiguous moments (like identifying if "I want a manager" is an actual escalation vs a benign statement).
4. **Summarization**: Computes Talk Ratio, Empathy Scores, and Sentiment Trajectories.
5. **Annotation**: Attaches specific moments to individual turns so the frontend can render targeted red/green highlights.

---

## 📂 Folder Structure

```text
ObserveCall.AI/
├── .env                # Global environment variables (e.g., GEMINI_API_KEY)
├── README.md           # Project documentation
├── backend/            # Python FastAPI Backend
│   ├── api/            # API routing and FastAPI app setup
│   │   ├── app.py
│   │   └── routes.py
│   ├── core/           # Core business logic
│   │   ├── ai_advisor.py  # Gemini LLM integration
│   │   ├── detector.py    # Moment detection (Regex + LLM)
│   │   ├── redactor.py    # PII masking engine
│   │   ├── summarizer.py  # Call summary metrics
│   │   └── validator.py   # Business rule validation
│   ├── models/         # Pydantic data schemas
│   │   └── schemas.py
│   ├── storage/        # In-memory database
│   │   └── memory_store.py
│   └── requirements.txt
└── frontend/           # React (Vite) Frontend
    ├── public/
    └── src/
        ├── components/ # Reusable UI components (Modals, Timeline, Transcripts)
        ├── pages/      # Main views (Dashboard)
        ├── services/   # Backend API client (api.js)
        ├── utils/      # Helper functions and formatters
        ├── App.jsx     # Root application component
        └── main.jsx    # React entry point
```

---

## ✨ Features

- **Automated PII Redaction**: Sensitive customer data is masked before it is ever saved or processed.
- **Visual Transcript Highlighting**: Real-time contextual highlights (Red for Escalation, Green for Empathy) right over the specific triggering words in the transcript.
- **Interactive Playback Timeline**: A horizontal timeline component visually graphs moments across the call duration.
- **Gemini AI Coaching Insights**: On-demand summaries identifying the core issue, resolution steps, agent strengths, and coaching opportunities.
- **Graceful Degradation**: If the Gemini API goes down or is unconfigured, the app falls back to a Regex-only detection engine without crashing.

---

## 🚀 Local Setup Instructions

Follow these steps to run the application on your local machine.

### 1. Environment Configuration
The `.env` file is located at the **root** of the project so that both the frontend and backend can access it. 
Ensure your `.env` contains your Gemini API Key:
```env
# /ObserveCall.AI/.env
GEMINI_API_KEY=your_actual_api_key_here
```

### 2. Run the Backend
The backend runs on Python 3.10+ and uses FastAPI.

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the development server (runs on port 8000)
uvicorn api.app:app --reload --port 8000
```
*The API will be available at `http://localhost:8000`. You can view the auto-generated Swagger UI at `http://localhost:8000/docs`.*

### 3. Run the Frontend
The frontend is a Vite-powered React application.

```bash
# Open a NEW terminal window and navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server (runs on port 5173)
npm run dev
```
*The web interface will be available at `http://localhost:5173`.*

---

## 🧪 Testing the Application
1. Open the frontend in your browser.
2. Click the **Ingest Call** button in the top right.
3. Click **Load Example** to automatically populate a test transcript.
4. Click **Ingest** to run the pipeline!
5. Select the call from the left sidebar to view the annotated transcript, timeline, and AI insights.
