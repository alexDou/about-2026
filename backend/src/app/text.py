"""Text rules every request field shares, equal to the browser's."""

from pydantic_core import PydanticCustomError

# What JavaScript's `trim()` removes.
_TRIMMED = "".join(
    map(
        chr,
        [0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x20, 0xA0, 0x1680, *range(0x2000, 0x200B)]
        + [0x2028, 0x2029, 0x202F, 0x205F, 0x3000, 0xFEFF],
    )
)


def trim(value: str) -> str:
    return value.strip(_TRIMMED)


def refuse_null(value: object) -> object:
    """An optional field is left out, never sent as null, as zod's `.optional()` has it."""
    if value is None:
        raise PydanticCustomError("string_type", "Input should be a valid string")
    return value
