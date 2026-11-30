import unittest

from core.continuity_balance import (
    EVIDENCE_STATES,
    SCOPES,
    TIME_LAYERS,
    balance_frame,
    balance_principles,
    compose_balance_instruction,
)


class ContinuityBalanceTests(unittest.TestCase):
    def test_frame_preserves_success_and_failure_together(self):
        frame = balance_frame(
            scope="humanity",
            time_layer="present",
            evidence="partially_verified",
            strengths=("adaptation",),
            successes=("vaccination",),
            failures=("unequal access",),
            harms=("avoidable suffering",),
            unknowns=("long-term effects",),
            next_action="verify the evidence",
        )
        self.assertEqual(frame.scope, "humanity")
        self.assertIn("vaccination", frame.successes)
        self.assertIn("unequal access", frame.failures)
        self.assertTrue(frame.agency_preserved)

    def test_invalid_dimensions_are_safe(self):
        frame = balance_frame(scope="wrong", time_layer="wrong", evidence="wrong")
        self.assertEqual(frame.scope, "person")
        self.assertEqual(frame.time_layer, "present")
        self.assertEqual(frame.evidence, "unknown")

    def test_contract_rejects_worth_scoring(self):
        principles = balance_principles()
        self.assertIn("human worth", principles["no_score_of_worth"])
        instruction = compose_balance_instruction()
        self.assertIn("Do not turn outcomes into a score of worth", instruction)

    def test_dimensions_exist(self):
        self.assertTrue(SCOPES)
        self.assertTrue(TIME_LAYERS)
        self.assertIn("unknown", EVIDENCE_STATES)


if __name__ == "__main__":
    unittest.main()
