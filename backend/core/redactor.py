"""
redactor.py — Personal Identifiable Information (PII) Redaction Engine

WHY THIS FILE EXISTS:
Before transcripts are saved to the database or sent to the LLM for insight generation,
they must be scrubbed of sensitive customer information. This module provides regex-based
masking for Credit Cards, SSNs, Emails, and Phone Numbers.
"""

import re

# Compiled regex patterns for performance
# 1. Emails: standard username@domain format
EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')

# 2. Social Security Numbers (SSN): 9 digits with optional dashes (XXX-XX-XXXX or XXXXXXXXX)
SSN_PATTERN = re.compile(r'\b\d{3}[-]?\d{2}[-]?\d{4}\b')

# 3. Phone Numbers: US-centric format (10-11 digits), optional parentheses, dashes, spaces
PHONE_PATTERN = re.compile(r'\b(?:\+?1[-.\s]?)?\(?[2-9]\d{2}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b')

# 4. Credit Cards: 13-19 digits, possibly separated by spaces or dashes.
# Checked last to prevent false positives from overlapping with SSNs or Phone numbers.
CC_PATTERN = re.compile(r'\b(?:\d[ -]*?){13,19}\b')


def redact_pii(text: str) -> str:
    """
    Sanitize text by finding and replacing sensitive PII data with redaction markers.
    """
    if not text:
        return text
        
    # Order of execution is important. 
    # More specific patterns (Emails, SSNs, Phones) are run before generic digit sequences (CCs).
    
    text = EMAIL_PATTERN.sub('[REDACTED_EMAIL]', text)
    text = SSN_PATTERN.sub('[REDACTED_SSN]', text)
    text = PHONE_PATTERN.sub('[REDACTED_PHONE]', text)
    text = CC_PATTERN.sub('[REDACTED_CC]', text)
    
    return text
