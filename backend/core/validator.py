
class DuplicateCallError(Exception):
    """Raised when trying to ingest a call with an existing callId."""
    
    def __init__(self, call_id: str):
        self.call_id = call_id
        self.message = f"A call with ID '{call_id}' already exists"
        super().__init__(self.message)


class CallNotFoundError(Exception):
    """Raised when trying to retrieve a call that doesn't exist."""
    
    def __init__(self, call_id: str):
        self.call_id = call_id
        self.message = f"No call found with ID '{call_id}'"
        super().__init__(self.message)


class ValidationError(Exception):
    """Raised when business rule validation fails."""
    
    def __init__(self, message: str):
        self.message = message
        super().__init__(self.message)


def validate_turns(turns: list[dict], duration: float) -> None:
    
    for i, turn in enumerate(turns):
        # Check chronological order
        if i > 0 and turn["t"] < turns[i - 1]["t"]:
            raise ValidationError(
                f"Turn {i} timestamp ({turn['t']}s) is earlier than "
                f"turn {i-1} timestamp ({turns[i-1]['t']}s). "
                f"Turns must be in chronological order."
            )
        



def sanitize_text(text: str) -> str:
    
    return " ".join(text.split())
