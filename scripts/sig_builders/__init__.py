"""Modular signature stage builders imported by `scripts/generate_demos.py`."""

from . import guanmo, physics_panache, stringers, yu1dot_motions, yu1dot_sets

SIGNATURES = {
    **guanmo.SIGNATURES,
    **yu1dot_sets.SIGNATURES,
    **stringers.SIGNATURES,
    **yu1dot_motions.SIGNATURES,
    **physics_panache.SIGNATURES,
}
