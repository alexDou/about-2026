"""Tells a page's language from its script and its most common words."""

import re
from typing import Final

DEFAULT_LANGUAGE: Final = "en"

_COMMON_WORDS: Final = {
    "en": "the and of to is in that for with are it this not from by",
    "de": "der die das und ist nicht mit ein eine für von zu den auf wird",
    "es": "el la los las que y en un una es por con para del se",
}


def detect_language(text: str) -> str:
    letters = [character for character in text if character.isalpha()]
    cyrillic = sum("\u0400" <= character <= "\u04ff" for character in letters)
    if cyrillic * 2 > len(letters):
        return "ru"
    words = re.findall(r"[^\W\d_]+", text.lower())
    counts = {
        language: sum(word in common.split() for word in words)
        for language, common in _COMMON_WORDS.items()
    }
    # The first one wins a tie, so a page with too little text counts as English.
    return max(counts, key=lambda language: counts[language])
