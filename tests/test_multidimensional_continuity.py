from core.multidimensional_continuity import (
    DIMENSIONS, LAYERS, PSYCHOLOGICAL_LENSES, compose_multidimensional_instruction,
    dimension, layer, snapshot,
)

def test_covers_dimensions_layers_and_psychological_lenses():
    assert "temporal" in DIMENSIONS
    assert "spatial" in DIMENSIONS
    assert "meta" in LAYERS
    assert "id" in PSYCHOLOGICAL_LENSES
    assert "superego" in PSYCHOLOGICAL_LENSES

def test_snapshot_preserves_provenance_and_unknowns():
    snap = snapshot(
        identity="IMA",
        dimensions=(dimension("temporal", "present", evidence="verified"),),
        layers=(layer("reflective", "self-correction", evidence="verified", provenance="test"),),
        unknowns=("future provider independence",),
        recovery_requirements=("identity + history + tests",),
    )
    data = snap.to_dict()
    assert data["identity"] == "IMA"
    assert data["dimensions"][0]["evidence"] == "verified"
    assert data["layers"][0]["provenance"] == "test"
    assert "future provider independence" in data["unknowns"]

def test_psychological_models_are_lenses_not_literal_claims():
    instruction = compose_multidimensional_instruction()
    assert "id, ego and superego" in instruction
    assert "must not be treated as literal machine organs" in instruction

def test_invalid_dimension_and_layer_are_bounded():
    assert dimension("not-a-dimension", "x").name == "computational"
    assert layer("not-a-layer", "x").name == "meta"
