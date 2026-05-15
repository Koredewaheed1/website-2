"""
Email text preprocessing utilities.
Handles subject+body combination, normalization, and token counting.
"""
import re
import html


def preprocess_email(text: str) -> str:
    """
    Clean and normalize email text for model input.
    Mimics the preprocessing from the research notebooks.
    """
    if not text:
        return ""

    # Decode HTML entities
    text = html.unescape(text)

    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text)

    # Remove common email headers (simplified)
    header_patterns = [
        r'^From:.*$',
        r'^To:.*$',
        r'^Cc:.*$',
        r'^Date:.*$',
        r'^Subject:.*$',
        r'^Reply-To:.*$',
        r'^Return-Path:.*$',
        r'^Message-ID:.*$',
        r'^MIME-Version:.*$',
        r'^Content-Type:.*$',
    ]
    for pattern in header_patterns:
        text = re.sub(pattern, '', text, flags=re.MULTILINE | re.IGNORECASE)

    # Normalize URLs (keep domain but mask path)
    text = re.sub(r'http[s]?://[^\s]+', lambda m: mask_url(m.group()), text)

    # Remove excessive punctuation
    text = re.sub(r'[!]{2,}', '!', text)
    text = re.sub(r'[?]{2,}', '?', text)

    # Normalize email addresses
    text = re.sub(r'\S+@\S+', '[EMAIL]', text)

    # Strip and return
    text = text.strip()

    # Truncate if extremely long (models typically use 512 tokens)
    words = text.split()
    if len(words) > 800:
        text = ' '.join(words[:800])

    return text


def mask_url(url: str) -> str:
    """Mask URL path while keeping domain for feature extraction."""
    try:
        # Extract domain part
        domain_match = re.search(r'http[s]?://([^/\s]+)', url)
        if domain_match:
            domain = domain_match.group(1)
            return f"http://{domain}/[...]"
    except Exception:
        pass
    return "http://[URL]"


def combine_subject_body(subject: str, body: str) -> str:
    """Combine subject and body text as done in the research."""
    subject = (subject or "").strip()
    body = (body or "").strip()

    if subject and body:
        return f"{subject}\n\n{body}"
    elif subject:
        return subject
    elif body:
        return body
    return ""


def count_tokens(text: str) -> int:
    """Approximate token count (rough heuristic)."""
    # Simple whitespace-based tokenization
    # Real tokenizers use subword tokenization, this is an approximation
    words = text.split()
    # Account for subword splitting (common words = 1 token, rare words = 2-3 tokens)
    estimated = int(len(words) * 1.3)
    return estimated
