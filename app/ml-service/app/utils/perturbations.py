"""
Adversarial perturbation functions for testing model robustness.
Implements the 4 attack types from the research paper:
1. Synonym substitution
2. Character-level noise
3. Whitespace injection
4. Homoglyph substitution
"""
import random
import re

# Seed for reproducibility in testing
random.seed(42)

SYNONYMS = {
    "verify": "confirm",
    "account": "profile",
    "click": "select",
    "urgent": "important",
    "password": "credential",
    "login": "sign-in",
    "suspend": "restrict",
    "update": "refresh",
    "confirm": "validate",
    "immediately": "promptly",
    "bank": "financial institution",
    "access": "entry",
    "security": "protection",
    "alert": "warning",
    "unauthorized": "unapproved",
    "limited": "restricted",
    "expires": "ends",
    "validate": "confirm",
    "restricted": "limited",
    "private": "personal",
    "secure": "protected",
    "official": "formal",
    "confidential": "private",
    "notification": "notice",
}

# Latin -> Cyrillic homoglyphs
HOMOGLYPHS = {
    'a': '\u0430',  # CYRILLIC SMALL LETTER A
    'e': '\u0435',  # CYRILLIC SMALL LETTER IE
    'o': '\u043e',  # CYRILLIC SMALL LETTER O
    'p': '\u0440',  # CYRILLIC SMALL LETTER ER
    'c': '\u0441',  # CYRILLIC SMALL LETTER ES
    'x': '\u0445',  # CYRILLIC SMALL LETTER HA
    'y': '\u0443',  # CYRILLIC SMALL LETTER U
    'A': '\u0410',  # CYRILLIC CAPITAL LETTER A
    'E': '\u0415',  # CYRILLIC CAPITAL LETTER IE
    'O': '\u041e',  # CYRILLIC CAPITAL LETTER O
    'P': '\u0420',  # CYRILLIC CAPITAL LETTER ER
    'C': '\u0421',  # CYRILLIC CAPITAL LETTER ES
    'X': '\u0425',  # CYRILLIC CAPITAL LETTER HA
    'T': '\u0422',  # CYRILLIC CAPITAL LETTER TE
    'M': '\u041c',  # CYRILLIC CAPITAL LETTER EM
    'H': '\u041d',  # CYRILLIC CAPITAL LETTER EN
}


def synonym_substitution(text: str, prob: float = 0.15) -> str:
    """
    Replace phishing-specific vocabulary with synonyms.
    Matches the research: 15% word probability.
    """
    words = text.split()
    result = []
    for word in words:
        clean = re.sub(r'[^\w]', '', word.lower())
        if clean in SYNONYMS and random.random() < prob:
            # Preserve original casing and punctuation
            synonym = SYNONYMS[clean]
            # Match case
            if word[0].isupper():
                synonym = synonym.capitalize()
            # Reattach punctuation
            prefix = re.match(r'^\W*', word).group()
            suffix = re.search(r'\W*$', word).group()
            result.append(prefix + synonym + suffix)
        else:
            result.append(word)
    return ' '.join(result)


def homoglyph_attack(text: str, prob: float = 0.08) -> str:
    """
    Replace Latin characters with visually identical Cyrillic equivalents.
    Matches the research: 8% character probability.
    """
    result = []
    for char in text:
        if char in HOMOGLYPHS and random.random() < prob:
            result.append(HOMOGLYPHS[char])
        else:
            result.append(char)
    return ''.join(result)


def whitespace_injection(text: str, prob: float = 0.05) -> str:
    """
    Randomly split words with zero-width or extra whitespace.
    Matches the research: 5% word probability.
    """
    words = text.split()
    result = []
    for word in words:
        if len(word) > 3 and random.random() < prob:
            # Insert zero-width space or regular space at random position
            pos = random.randint(1, len(word) - 1)
            # Use zero-width space (U+200B) for subtle obfuscation
            result.append(word[:pos] + '\u200b' + word[pos:])
        else:
            result.append(word)
    return ' '.join(result)


def character_noise(text: str, prob: float = 0.03) -> str:
    """
    Random letter swaps and character-level noise.
    Matches the research: 3% random letter swaps.
    """
    chars = list(text)
    for i in range(len(chars)):
        if chars[i].isalpha() and random.random() < prob:
            # Swap with adjacent character
            if i + 1 < len(chars) and chars[i + 1].isalpha():
                chars[i], chars[i + 1] = chars[i + 1], chars[i]
    return ''.join(chars)


def apply_perturbation(text: str, perturbation_type: str, prob: float = None) -> str:
    """
    Apply the specified perturbation to the text.

    Args:
        text: Original email text
        perturbation_type: One of 'synonym', 'homoglyph', 'whitespace', 'char_noise'
        prob: Override default probability
    """
    default_probs = {
        "synonym": 0.15,
        "homoglyph": 0.08,
        "whitespace": 0.05,
        "char_noise": 0.03,
    }
    prob = prob or default_probs.get(perturbation_type, 0.1)

    if perturbation_type == "synonym":
        return synonym_substitution(text, prob)
    elif perturbation_type == "homoglyph":
        return homoglyph_attack(text, prob)
    elif perturbation_type == "whitespace":
        return whitespace_injection(text, prob)
    elif perturbation_type == "char_noise":
        return character_noise(text, prob)
    else:
        # Default: apply synonym substitution
        return synonym_substitution(text, 0.15)
