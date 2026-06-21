"""
detector.py — Moment detection engine (THE HEART OF THE APP).

WHY THIS FILE EXISTS:
This implements the detectMoments(turns) function from Part 2 of the problem.
It takes the turns array and returns a list of moment objects by applying
all 4 detection rules.

THE 4 RULES:
1. Escalation Signal  — Customer says keywords like "cancel", "manager", etc.
2. Empathy Statement  — Agent says phrases like "I understand", "I'm sorry", etc.
3. Dead Air           — Gap between consecutive turns exceeds 15 seconds
4. Long Monologue     — Any single turn exceeding 50 words

CRITICAL IMPLEMENTATION NOTES:
- Each rule is checked independently (NO elif — a turn can trigger MULTIPLE moments)
- All text matching is CASE-INSENSITIVE (text.lower())
- Dead air is flagged on the turn where speech RESUMES (not the previous turn)
- matchedText must contain the specific trigger (keyword, phrase, gap, or word count)
- Moments are sorted by turnIndex for consistent ordering
"""

ESCALATION_KEYWORDS: list[str] = [
    "cancel",
    "refund",
    "manager",
    "lawsuit",
    "ridiculous",
    "unacceptable",
]


import re

EMPATHY_PATTERNS: list[tuple[str, re.Pattern]] = [
    ("i understand",  re.compile(r"\bi\b.*\bunderstand\b", re.IGNORECASE)),
    ("i'm sorry",     re.compile(r"\bi(?:'m|\s+am)\b.*\bsorry\b", re.IGNORECASE)),
    ("i apologise",   re.compile(r"\bi\b.*\bapologise\b", re.IGNORECASE)),
    ("i apologize",   re.compile(r"\bi\b.*\bapologize\b", re.IGNORECASE)),
    ("i can see why", re.compile(r"\bi\b.*\bcan\b.*\bsee\b.*\bwhy\b", re.IGNORECASE)),
]

# Thresholds
DEAD_AIR_THRESHOLD_SECONDS: int = 15  # seconds
LONG_MONOLOGUE_THRESHOLD_WORDS: int = 50  # words


# ──────────────────────────────────────────────
# Individual rule checkers
# Each returns a list (can be empty or have 1+ moments)
# ──────────────────────────────────────────────

def _check_escalation(turn: dict, index: int) -> list[dict]:
    
    if turn["speaker"] != "customer":
        return []
    
    moments = []
    text_lower = turn["text"].lower()
    
    for keyword in ESCALATION_KEYWORDS:
        if keyword in text_lower:
            moments.append({
                "type": "escalation_signal",
                "turnIndex": index,
                "t": turn["t"],
                "speaker": turn["speaker"],
                "matchedText": keyword,
            })
    
    return moments


def _check_empathy(turn: dict, index: int) -> list[dict]:
    
    if turn["speaker"] != "agent":
        return []
    
    moments = []
    text = turn["text"]
    
    for phrase_label, pattern in EMPATHY_PATTERNS:
        match = pattern.search(text)
        if match:
            moments.append({
                "type": "empathy_statement",
                "turnIndex": index,
                "t": turn["t"],
                "speaker": turn["speaker"],
                "matchedText": match.group(0),
            })
    
    return moments


def _check_dead_air(
    current_turn: dict, prev_turn: dict, index: int
) -> list[dict]:
    
    gap = current_turn["t"] - prev_turn["t"]
    
    if gap > DEAD_AIR_THRESHOLD_SECONDS:
        return [{
            "type": "dead_air",
            "turnIndex": index,
            "t": current_turn["t"],
            "speaker": current_turn["speaker"],
            "matchedText": f"{gap:.0f}s silence",
        }]
    
    return []


def _check_long_monologue(turn: dict, index: int) -> list[dict]:
    
    word_count = len(turn["text"].split())
    
    if word_count > LONG_MONOLOGUE_THRESHOLD_WORDS:
        return [{
            "type": "long_monologue",
            "turnIndex": index,
            "t": turn["t"],
            "speaker": turn["speaker"],
            "matchedText": f"{word_count} words",
        }]
    
    return []


# ──────────────────────────────────────────────
# Main detection function
# ──────────────────────────────────────────────

def detect_moments(turns: list[dict]) -> list[dict]:
    from core.ai_advisor import verify_candidate_moments
    
    deterministic_moments: list[dict] = []
    candidate_moments: list[dict] = []
    
    for i, turn in enumerate(turns):
        # Rule 1: Escalation signals (customer only) -> Candidates for LLM verification
        candidate_moments.extend(_check_escalation(turn, i))
        
        # Rule 2: Empathy statements (agent only) -> Candidates for LLM verification
        candidate_moments.extend(_check_empathy(turn, i))
        
        # Rule 3: Dead air (needs previous turn for gap calculation) -> Deterministic
        if i > 0:
            deterministic_moments.extend(_check_dead_air(turn, turns[i - 1], i))
        
        # Rule 4: Long monologue (either speaker) -> Deterministic
        deterministic_moments.extend(_check_long_monologue(turn, i))
    
    # HYBRID APPROACH: Verify the contextual candidates using the LLM
    verified_candidates = verify_candidate_moments(turns, candidate_moments)
    
    # Combine verified candidates with deterministic moments
    moments = deterministic_moments + verified_candidates
    
    # Sort by turnIndex for consistent, predictable ordering
    moments.sort(key=lambda m: (m["turnIndex"], m["type"]))
    
    return moments
