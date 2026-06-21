from pydantic import BaseModel, Field
from typing import Literal


# ──────────────────────────────────────────────
# INPUT MODELS (what the API receives)
# ──────────────────────────────────────────────

class TurnSchema(BaseModel):
    
    speaker: Literal["agent", "customer"] = Field(
        ...,
        description="Who is speaking — must be 'agent' or 'customer'"
    )
    text: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="The words spoken in this turn"
    )
    t: float = Field(
        ...,
        ge=0,
        description="Timestamp in seconds from the start of the call"
    )


class CallIngestRequest(BaseModel):
    
    callId: str = Field(
        ...,
        min_length=1,
        max_length=100,
        pattern=r'^[a-zA-Z0-9_-]+$',
        description="Unique call identifier (alphanumeric, dash, underscore only)"
    )
    agentName: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="Name of the agent who handled the call"
    )
    duration: float = Field(
        ...,
        gt=0,
        description="Total call duration in seconds"
    )
    turns: list[TurnSchema] = Field(
        ...,
        min_length=1,
        description="List of transcript turns (must have at least one)"
    )


# ──────────────────────────────────────────────
# INTERNAL MODELS (used between modules)
# ──────────────────────────────────────────────

class MomentSchema(BaseModel):
    
    type: Literal[
        "escalation_signal",
        "empathy_statement",
        "dead_air",
        "long_monologue"
    ] = Field(..., description="Type of moment detected")
    turnIndex: int = Field(..., ge=0, description="0-based index of the turn")
    t: float = Field(..., ge=0, description="Timestamp of the turn")
    speaker: Literal["agent", "customer"] = Field(
        ..., description="Speaker at the time of the moment"
    )
    matchedText: str = Field(
        ..., description="The specific text/phrase that triggered the moment"
    )


class TalkRatio(BaseModel):
    agent: int = Field(..., ge=0, le=100, description="Agent turn percentage")
    customer: int = Field(..., ge=0, le=100, description="Customer turn percentage")


class CallSummary(BaseModel):
    
    talkRatio: TalkRatio
    escalationCount: int = Field(..., ge=0)
    empathyScore: float = Field(..., ge=0, le=1.0)
    sentimentArc: Literal["improved", "declined", "neutral"]


# ──────────────────────────────────────────────
# RESPONSE MODELS (what the API returns)
# ──────────────────────────────────────────────

class CallIngestResponse(BaseModel):
    """Response after successfully ingesting a call."""
    callId: str
    momentCount: int


class AnnotatedTurn(BaseModel):
    """A turn with its detected moments attached."""
    speaker: Literal["agent", "customer"]
    text: str
    t: float
    moments: list[MomentSchema] = Field(default_factory=list)


class CallListItem(BaseModel):
    """Summary of a call for the list view."""
    callId: str
    agentName: str
    duration: float
    momentCount: int
    empathyScore: float
    sentimentArc: Literal["improved", "declined", "neutral"]


class CallDetailResponse(BaseModel):
    """Full call detail with annotated turns and summary."""
    callId: str
    agentName: str
    duration: float
    annotatedTurns: list[AnnotatedTurn]
    moments: list[MomentSchema]
    summary: CallSummary


class AIInsight(BaseModel):
    """AI-generated coaching insight from Gemini."""
    issue: str = Field(..., description="2-3 sentence issue summary")
    resolution: list[str] = Field(..., description="Numbered resolution steps")
    agentStrengths: list[str] = Field(
        default_factory=list, description="Positive behaviors to reinforce"
    )
    coachingOpportunities: list[str] = Field(
        default_factory=list, description="Areas for improvement"
    )


class AIInsightResponse(BaseModel):
    """Response wrapper for AI coaching insights."""
    status: Literal["success", "unavailable"]
    insight: AIInsight | None = None
    reason: str | None = None
