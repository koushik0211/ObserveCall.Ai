
def compute_summary(turns: list[dict], moments: list[dict]) -> dict:
    
    talk_ratio = _compute_talk_ratio(turns)
    escalation_count = _count_moments_by_type(moments, "escalation_signal")
    empathy_count = _count_moments_by_type(moments, "empathy_statement")
    empathy_score = _compute_empathy_score(empathy_count, escalation_count)
    sentiment_arc = _compute_sentiment_arc(turns, moments)
    
    return {
        "talkRatio": talk_ratio,
        "escalationCount": escalation_count,
        "empathyScore": empathy_score,
        "sentimentArc": sentiment_arc,
    }


def _compute_talk_ratio(turns: list[dict]) -> dict:
    
    total = len(turns)
    if total == 0:
        return {"agent": 0, "customer": 0}
    
    agent_count = sum(1 for t in turns if t["speaker"] == "agent")
    customer_count = total - agent_count
    
    return {
        "agent": round(agent_count / total * 100),
        "customer": round(customer_count / total * 100),
    }


def _count_moments_by_type(moments: list[dict], moment_type: str) -> int:
    """Count moments of a specific type."""
    return sum(1 for m in moments if m["type"] == moment_type)


def _compute_empathy_score(empathy_count: int, escalation_count: int) -> float:
    
    if escalation_count == 0:
        return 1.0
    
    return min(empathy_count / escalation_count, 1.0)


def _compute_sentiment_arc(turns: list[dict], moments: list[dict]) -> str:
    
    if not turns:
        return "neutral"
    
    mid = len(turns) // 2
    
    # Get indices of all escalation moments
    escalation_indices = [
        m["turnIndex"] for m in moments
        if m["type"] == "escalation_signal"
    ]
    
    if not escalation_indices:
        return "neutral"  # No escalations → neutral
    
    # Check which half has escalations
    has_first_half = any(idx < mid for idx in escalation_indices)
    has_second_half = any(idx >= mid for idx in escalation_indices)
    
    if has_first_half and not has_second_half:
        return "improved"
    elif has_second_half and not has_first_half:
        return "declined"
    else:
        return "neutral"
