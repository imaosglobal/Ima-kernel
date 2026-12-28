"""Compatibility validator backed by the universal knowledge runtime."""

from learning.universal_knowledge_runtime import validate_source


def validate(source):
    if not source:
        return {
            "verified": False,
            "confidence": 0,
            "checks": [],
            "failures": ["empty_source"],
        }

    result = validate_source(source)

    # Preserve the historical validator contract while exposing richer audit data.
    return {
        "verified": result["verified"],
        "confidence": result["confidence"],
        "checks": result["checks"],
        "failures": result["failures"],
        "record": result["record"],
    }
