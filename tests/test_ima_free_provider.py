import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_free_provider import (route, OnDeviceOpenModelAdapter,
                               FreeTierHelperAdapter)


def test_native_first_always():
    d = route(True, OnDeviceOpenModelAdapter(True, True),
              FreeTierHelperAdapter(True, False, True, True))
    assert d.provider == "ima-native" and d.cost == 0.0 and not d.helper


def test_helpers_disabled_by_default():
    d = route(False, OnDeviceOpenModelAdapter(), FreeTierHelperAdapter())
    assert d.provider == "ima-native" and d.cost == 0.0


def test_on_device_when_bundled_and_enabled():
    d = route(False, OnDeviceOpenModelAdapter(True, True))
    assert d.provider == "on-device-open-model" and d.helper and d.cost == 0.0


def test_on_device_not_available_without_model():
    d = route(False, OnDeviceOpenModelAdapter(True, False))
    assert d.provider == "ima-native"


def test_free_tier_requires_no_card_cap_and_approval():
    ok = FreeTierHelperAdapter(True, False, True, True)
    assert route(False, None, ok).provider == "free-tier-helper"
    for bad in (FreeTierHelperAdapter(True, True, True, True),    # card
                FreeTierHelperAdapter(True, False, False, True),  # over cap
                FreeTierHelperAdapter(True, False, True, False)): # no approval
        assert route(False, None, bad).provider == "ima-native"


def test_child_surface_helpers_off():
    d = route(False, OnDeviceOpenModelAdapter(True, True),
              FreeTierHelperAdapter(True, False, True, True),
              child_surface=True)
    assert d.provider == "ima-native"


def test_cost_always_zero():
    for native in (True, False):
        assert route(native, OnDeviceOpenModelAdapter(True, True),
                     FreeTierHelperAdapter(True, False, True, True)).cost == 0.0
