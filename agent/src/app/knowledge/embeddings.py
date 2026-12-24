"""Turns text into vectors with Gemini."""

import httpx
from google import genai
from google.genai import errors, types

from app.knowledge.schema import EMBEDDING_DIMENSIONS, EMBEDDING_MODEL


class EmbeddingError(Exception):
    """No usable vector. The message holds nothing from the request or the answer."""


class GeminiEmbeddings:
    def __init__(self, api_key: str, transport: httpx.BaseTransport | None = None) -> None:
        self._client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=30_000,  # milliseconds
                retry_options=types.HttpRetryOptions(attempts=4),
                client_args={"transport": transport} if transport else None,
            ),
        )

    def embed_text(self, title: str, text: str) -> list[float]:
        """A page's text, in the form the model expects of a document. Raises `EmbeddingError`.

        Changing the form changes every vector: raise `CHUNKING_VERSION` with it. One text per
        call, because the model merges several into one vector.
        """
        return self._embed(f"title: {title} | text: {text}")

    def embed_query(self, query: str) -> list[float]:
        """What to search for, in the form that matches `embed_text`. Raises `EmbeddingError`."""
        return self._embed(f"task: search result | query: {query}")

    def _embed(self, content: str) -> list[float]:
        try:
            response = self._client.models.embed_content(
                model=EMBEDDING_MODEL,
                contents=content,
                config=types.EmbedContentConfig(output_dimensionality=EMBEDDING_DIMENSIONS),
            )
        except errors.APIError as error:
            raise EmbeddingError(f"Gemini answered {error.code}") from error
        except httpx.HTTPError as error:
            raise EmbeddingError(f"Gemini cannot be reached: {type(error).__name__}") from error
        values = response.embeddings[0].values if response.embeddings else None
        if values is None or len(values) != EMBEDDING_DIMENSIONS:
            raise EmbeddingError("Gemini answered without a usable vector")
        return values
