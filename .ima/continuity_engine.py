"""Canonical adapter for IMA's intergenerational continuity layer."""
from learning.intergenerational_memory import LivingMemory, Provenance, verify_store

__all__ = ["LivingMemory", "Provenance", "verify_store"]

if __name__ == "__main__":
    print(verify_store())
