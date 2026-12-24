import pytest

from app.knowledge.sync.language import detect_language


@pytest.mark.parametrize(
    ("text", "language"),
    [
        ("The store follows the data.", "en"),
        ("Der Speicher folgt den Daten und nicht dem Team.", "de"),
        ("El almacén sigue a los datos y no al equipo.", "es"),
        ("Хранилище следует за данными, а не за Kafka.", "ru"),
        ("A recommendation feed, or лента, is in the cache.", "en"),
        ("Kafka", "en"),
    ],
)
def test_tells_the_language(text: str, language: str) -> None:
    assert detect_language(text) == language
