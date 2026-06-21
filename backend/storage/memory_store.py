"""
memory_store.py — In-memory storage module (SWAPPABLE).

WHY THIS FILE EXISTS:
The problem statement says: "Write your storage as a separate module —
switching to a real database later should mean changing only that one file."

This is THE file. All data access goes through these 5 functions.
To switch to PostgreSQL, Redis, or MongoDB later, you'd rewrite ONLY this file
with the same function signatures.

HOW IT WORKS:
- Uses a plain Python dictionary: calls_db[callId] = {call_data}
- Data lives in memory — lost when the server restarts (acceptable per spec)
- Functions take and return plain dicts — no Pydantic, no FastAPI knowledge
- The storage layer is "dumb" — it just stores and retrieves, no business logic

DESIGN DECISIONS:
- Dict key = callId (O(1) lookup)
- get_all_calls returns a list of summaries, not full call objects (efficiency)
- agent_filter is case-insensitive for better UX
"""

# ──────────────────────────────────────────────
# In-memory database — a simple Python dictionary
# Key: callId (string)
# Value: dict with all call data (turns, moments, summary, etc.)
# ──────────────────────────────────────────────
_calls_db: dict[str, dict] = {}


def save_call(call_data: dict) -> None:
    """
    Store a fully processed call in memory.
    
    Args:
        call_data: Dict containing callId, agentName, duration,
                   turns, moments, summary, annotatedTurns
    
    The call_data dict is stored as-is. The key is call_data["callId"].
    """
    _calls_db[call_data["callId"]] = call_data


def get_call(call_id: str) -> dict | None:
    """
    Retrieve a single call by its ID.
    
    Args:
        call_id: The unique call identifier
    
    Returns:
        The full call dict if found, or None if not found.
    """
    return _calls_db.get(call_id, None)


def get_all_calls(agent_filter: str | None = None) -> list[dict]:
    """
    List all stored calls, optionally filtered by agent name.
    
    Args:
        agent_filter: If provided, only return calls where the agent name
                      matches (case-insensitive partial match).
    
    Returns:
        List of call summary dicts (callId, agentName, duration,
        momentCount, empathyScore, sentimentArc).
    
    WHY we return summaries, not full objects:
    The GET /calls endpoint only needs summary info for the list view.
    Returning full annotated turns for every call would be wasteful.
    """
    results = []
    
    for call in _calls_db.values():
        # Apply agent filter (case-insensitive)
        if agent_filter:
            if agent_filter.lower() not in call["agentName"].lower():
                continue
        
        # Return only the fields needed for the list view
        results.append({
            "callId": call["callId"],
            "agentName": call["agentName"],
            "duration": call["duration"],
            "momentCount": len(call["moments"]),
            "empathyScore": call["summary"]["empathyScore"],
            "sentimentArc": call["summary"]["sentimentArc"],
        })
    
    # Reverse the results so the newest ingested calls appear at the top
    results.reverse()
    return results


def call_exists(call_id: str) -> bool:
    """
    Check if a call with the given ID already exists.
    
    Used to prevent duplicate callId ingestion (returns 409 Conflict).
    """
    return call_id in _calls_db


def clear_all() -> None:
    """
    Remove all stored calls. Used for testing.
    """
    _calls_db.clear()
