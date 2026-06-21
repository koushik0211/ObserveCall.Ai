"""
routes.py — All API endpoint handlers.

WHY THIS FILE EXISTS:
This defines the 5 REST endpoints that the frontend calls:
1. POST /calls         — Ingest a transcript
2. GET  /calls         — List all calls (with optional ?agent= filter)
3. GET  /calls/{id}    — Get full call detail with annotated turns
4. GET  /calls/{id}/moments — Get moments list only (for sidebar)
5. GET  /calls/{id}/insights — Get AI coaching insight (Gemini)

DATA FLOW (for POST /calls):
  Request body → Pydantic validation → Business validation →
  Detect moments → Compute summary → Annotate turns → Save to store →
  Return {callId, momentCount}

SEPARATION OF CONCERNS:
- Routes only handle HTTP (request parsing, response formatting)
- Business logic lives in core/ (detector, summarizer, validator)
- Data access lives in storage/ (memory_store)
"""

from fastapi import APIRouter, Query
from models.schemas import (
    CallIngestRequest,
    CallIngestResponse,
    CallListItem,
    CallDetailResponse,
    MomentSchema,
    AIInsightResponse,
)
from core.detector import detect_moments
from core.summarizer import compute_summary
from core.validator import (
    validate_turns,
    sanitize_text,
    DuplicateCallError,
    CallNotFoundError,
)
from core.ai_advisor import generate_coaching_insight
from core.redactor import redact_pii
from storage.memory_store import save_call, get_call, get_all_calls, call_exists

# Create the API router
router = APIRouter()


# ──────────────────────────────────────────────
# POST /calls — Ingest a transcript
# ──────────────────────────────────────────────

@router.post("/calls", response_model=CallIngestResponse, status_code=201)
async def ingest_call(request: CallIngestRequest):
    
    # Step 1: Check for duplicate
    if call_exists(request.callId):
        raise DuplicateCallError(request.callId)
    
    # Step 2: Convert Pydantic models to plain dicts, sanitize & redact PII
    turns = []
    for turn in request.turns:
        sanitized = sanitize_text(turn.text)
        redacted = redact_pii(sanitized)
        turns.append({
            "speaker": turn.speaker,
            "text": redacted,
            "t": turn.t,
        })
    
    # Step 3: Business rule validation
    validate_turns(turns, request.duration)
    
    # Step 4: Detect moments (the core analysis)
    moments = detect_moments(turns)
    
    # Step 5: Compute summary
    summary = compute_summary(turns, moments)
    
    # Step 6: Annotate turns — attach moments to each turn
    annotated_turns = []
    for i, turn in enumerate(turns):
        turn_moments = [m for m in moments if m["turnIndex"] == i]
        annotated_turns.append({
            **turn,
            "moments": turn_moments,
        })
    
    # Step 7: Save everything
    call_data = {
        "callId": request.callId,
        "agentName": request.agentName,
        "duration": request.duration,
        "turns": turns,
        "moments": moments,
        "summary": summary,
        "annotatedTurns": annotated_turns,
    }
    save_call(call_data)
    
    # Step 8: Return success
    return CallIngestResponse(
        callId=request.callId,
        momentCount=len(moments),
    )


# ──────────────────────────────────────────────
# GET /calls — List all calls
# ──────────────────────────────────────────────

@router.get("/calls", response_model=list[CallListItem])
async def list_calls(
    agent: str | None = Query(
        default=None,
        description="Filter calls by agent name (case-insensitive partial match)"
    ),
):
    calls = get_all_calls(agent_filter=agent)
    return calls


# ──────────────────────────────────────────────
# GET /calls/{call_id} — Full call detail
# ──────────────────────────────────────────────

@router.get("/calls/{call_id}", response_model=CallDetailResponse)
async def get_call_detail(call_id: str):
    
    call = get_call(call_id)
    
    if call is None:
        raise CallNotFoundError(call_id)
    
    return CallDetailResponse(
        callId=call["callId"],
        agentName=call["agentName"],
        duration=call["duration"],
        annotatedTurns=call["annotatedTurns"],
        moments=call["moments"],
        summary=call["summary"],
    )


# ──────────────────────────────────────────────
# GET /calls/{call_id}/moments — Moments only
# ──────────────────────────────────────────────

@router.get("/calls/{call_id}/moments", response_model=list[MomentSchema])
async def get_call_moments(call_id: str):
    
    call = get_call(call_id)
    
    if call is None:
        raise CallNotFoundError(call_id)
    
    return call["moments"]


# ──────────────────────────────────────────────
# GET /calls/{call_id}/insights — AI Coaching
# ──────────────────────────────────────────────

@router.get("/calls/{call_id}/insights", response_model=AIInsightResponse)
async def get_call_insights(call_id: str):
    
    call = get_call(call_id)
    
    if call is None:
        raise CallNotFoundError(call_id)
    
    # Check if we already have a cached insight
    if "aiInsight" in call and call["aiInsight"] is not None:
        return call["aiInsight"]
    
    # Generate new insight
    insight_result = generate_coaching_insight(
        summary=call["summary"],
        moments=call["moments"],
        turns=call["turns"],
        agent_name=call["agentName"],
    )
    
    # Cache the result in the store (so we don't call Gemini again for this call)
    call["aiInsight"] = insight_result
    
    return insight_result
