import unittest

from core.compositional_intelligence import (
    compose,
    compose_compositional_instruction,
    compositional_principles,
    relation,
    voice,
)

class CompositionalIntelligenceTests(unittest.TestCase):
    def test_preserves_multiple_voices_and_provenance(self):
        a = voice(
            name="experience",
            kind="experience",
            content="The person reports that the change helped.",
            source="person",
            evidence="partially_verified",
            provenance="direct report",
        )
        b = voice(
            name="outcome",
            kind="evidence",
            content="Observed outcome is still incomplete.",
            source="measurement",
            evidence="unknown",
        )
        result = compose(
            purpose="test a change",
            voices=(a, b),
            relations=(relation(
                left="experience",
                right="outcome",
                relation_type="depends_on",
                reason="The reported benefit needs outcome evidence.",
            ),),
            tensions=("experience is positive; outcome is not yet verified",),
        )
        self.assertEqual(len(result.voices), 2)
        self.assertEqual(result.voices[0].provenance, "direct report")
        self.assertEqual(result.relations[0].relation, "depends_on")

    def test_dissonance_is_not_forced_into_agreement(self):
        principles = compositional_principles()
        self.assertIn("dissonance", principles)
        self.assertIn("Do not force", compose_compositional_instruction())

    def test_result_requires_listening_and_revision(self):
        instruction = compose_compositional_instruction()
        for token in ("LISTEN", "VERIFY", "REVISE", "PRESERVE/RELEASE"):
            self.assertIn(token, instruction)

    def test_future_is_not_present_fact(self):
        self.assertIn("future", compositional_principles())
        self.assertIn("scenarios", compose_compositional_instruction())

if __name__ == "__main__":
    unittest.main()
