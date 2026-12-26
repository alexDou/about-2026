"""The store in the bucket: what the sync publishes there, the Agent reads through the mount."""

import sqlite3
from contextlib import closing
from pathlib import Path

import pytest
from google.api_core.exceptions import Forbidden, ServiceUnavailable

from app.knowledge.store import LocalStore, StoreError
from app.knowledge.sync.bucket_store import BucketStore
from app.knowledge.validator import KnowledgeError, validate_knowledge
from tests.knowledge.knowledge_file import write_commit
from tests.knowledge.sync.mock_bucket import MockBucket


@pytest.fixture
def bucket() -> MockBucket:
    return MockBucket()


@pytest.fixture
def store(bucket: MockBucket) -> BucketStore:
    return BucketStore(bucket)


def commits(store: BucketStore | LocalStore, tmp_path: Path) -> list[str]:
    """The Vault commit of every version the store offers, the live one first."""
    found = []
    for version in store.versions():
        copy = tmp_path / "copy.sqlite"
        store.fetch(version, copy)
        found.append(validate_knowledge(copy).vault_commit)
    return found


def test_an_empty_bucket_has_no_versions(store: BucketStore) -> None:
    assert store.versions() == []


def test_the_last_published_file_is_live_and_the_last_three_are_kept(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    for commit in ("one", "two", "three", "four"):
        store.publish(write_commit(tmp_path, commit))
    assert commits(store, tmp_path) == ["four", "three", "two"]
    assert len([name for name in bucket.contents if name.endswith(".sqlite")]) == 3


def test_publishing_the_same_file_again_does_not_push_out_older_ones(
    store: BucketStore, tmp_path: Path
) -> None:
    store.publish(write_commit(tmp_path, "one"))
    two = write_commit(tmp_path, "two")
    for _ in range(3):
        store.publish(two)
    assert commits(store, tmp_path) == ["two", "one"]


def test_the_agent_reads_the_mounted_bucket_as_its_own_folder(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    store.publish(write_commit(tmp_path, "one"))
    mounted = tmp_path / "mounted"
    mounted.mkdir()
    for name, (content, _) in bucket.contents.items():
        (mounted / name).write_bytes(content)
    assert commits(LocalStore(mounted), tmp_path) == ["one"]


def test_the_pointer_moves_after_the_file_is_there(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    version = store.publish(write_commit(tmp_path, "one"))
    assert bucket.uploads == [version.file, "current.json"]


def test_a_file_that_does_not_validate_is_not_uploaded(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    broken = write_commit(tmp_path, "one")
    with closing(sqlite3.connect(broken)) as db, db:
        db.execute("DELETE FROM core")
    with pytest.raises(KnowledgeError, match="core"):
        store.publish(broken)
    assert bucket.contents == {}


@pytest.mark.parametrize("failing", ["knowledge-", "current.json"])
def test_an_upload_that_fails_leaves_the_live_version(
    store: BucketStore, bucket: MockBucket, tmp_path: Path, failing: str
) -> None:
    store.publish(write_commit(tmp_path, "one"))

    def fail(name: str) -> None:
        if name.startswith(failing):
            raise ServiceUnavailable("try later")

    bucket.before_upload = fail
    with pytest.raises(StoreError, match="ServiceUnavailable"):
        store.publish(write_commit(tmp_path, "two"))
    assert commits(store, tmp_path) == ["one"]


def test_a_pointer_that_another_sync_moved_is_not_overwritten(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    store.publish(write_commit(tmp_path, "one"))

    def interfere(name: str) -> None:
        if name == "current.json":
            bucket.before_upload = lambda _: None
            BucketStore(bucket).publish(write_commit(tmp_path, "other"))

    bucket.before_upload = interfere
    with pytest.raises(StoreError, match="another sync"):
        store.publish(write_commit(tmp_path, "two"))
    assert commits(store, tmp_path) == ["other", "one"]


def test_an_old_file_that_cannot_be_deleted_does_not_fail_the_sync(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    def fail(_: str) -> None:
        raise Forbidden("no")

    bucket.before_delete = fail
    for commit in ("one", "two", "three", "four"):
        store.publish(write_commit(tmp_path, commit))
    assert commits(store, tmp_path) == ["four", "three", "two"]


def test_a_changed_or_missing_file_is_not_handed_out(
    store: BucketStore, bucket: MockBucket, tmp_path: Path
) -> None:
    version = store.publish(write_commit(tmp_path, "one"))
    copy = tmp_path / "copy.sqlite"
    bucket.put(version.file, b"something else")
    with pytest.raises(StoreError, match="hash"):
        store.fetch(version, copy)
    assert not copy.exists()
    del bucket.contents[version.file]
    with pytest.raises(StoreError, match="NotFound"):
        store.fetch(version, copy)


def test_a_damaged_pointer_is_reported(store: BucketStore, bucket: MockBucket) -> None:
    bucket.put("current.json", b"not json")
    with pytest.raises(StoreError, match="pointer"):
        store.versions()
