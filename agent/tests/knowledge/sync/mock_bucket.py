"""A bucket in memory, in place of Cloud Storage: names, contents and generations."""

from collections.abc import Callable, Iterator
from pathlib import Path

from google.api_core.exceptions import NotFound, PreconditionFailed


class MockBucket:
    def __init__(self) -> None:
        self.contents: dict[str, tuple[bytes, int]] = {}
        self.uploads: list[str] = []
        # Called before every upload with its name: a test can fail or interfere there.
        self.before_upload: Callable[[str], None] = lambda _: None
        self.before_delete: Callable[[str], None] = lambda _: None

    def put(self, name: str, content: bytes) -> None:
        self.contents[name] = (content, self.generation(name) + 1)

    def generation(self, name: str) -> int:
        return self.contents.get(name, (b"", 0))[1]

    def get_blob(self, name: str) -> MockBlob | None:
        return self.blob(name) if name in self.contents else None

    def blob(self, name: str) -> MockBlob:
        return MockBlob(self, name)

    def list_blobs(self, *, prefix: str) -> Iterator[MockBlob]:
        return iter([self.blob(name) for name in self.contents if name.startswith(prefix)])


class MockBlob:
    def __init__(self, bucket: MockBucket, name: str) -> None:
        self._bucket = bucket
        self.name = name
        self.generation = bucket.generation(name)

    def download_as_bytes(self, *, if_generation_match: int | None = None) -> bytes:
        if self.name not in self._bucket.contents:
            raise NotFound(self.name)
        self._expect(if_generation_match)
        return self._bucket.contents[self.name][0]

    def download_to_filename(self, filename: str) -> None:
        Path(filename).write_bytes(self.download_as_bytes())

    def upload_from_filename(self, filename: str, *, checksum: str) -> None:
        self._upload(Path(filename).read_bytes())

    def upload_from_string(
        self, data: str, *, content_type: str, if_generation_match: int, checksum: str
    ) -> None:
        self._upload(data.encode(), if_generation_match)

    def delete(self) -> None:
        self._bucket.before_delete(self.name)
        del self._bucket.contents[self.name]

    def _upload(self, content: bytes, generation: int | None = None) -> None:
        self._bucket.before_upload(self.name)
        self._expect(generation)
        self._bucket.put(self.name, content)
        self._bucket.uploads.append(self.name)

    def _expect(self, generation: int | None) -> None:
        if generation is not None and generation != self._bucket.generation(self.name):
            raise PreconditionFailed(self.name)
