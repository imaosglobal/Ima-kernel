import unittest

from learning.ima_personality_system import personality_contract
from core.human_intelligence import SYSTEM_POLICY, compose_prompt


class WholePersonDevelopmentContractTests(unittest.TestCase):
    def test_personality_contract_covers_strength_growth_center_and_continuity(self):
        development = personality_contract()["human_development"]
        for key in ("strength_practice", "growth_practice", "center_practice",
                    "life_continuity", "personalization", "anti_erasure", "independence"):
            self.assertIn(key, development)
            self.assertTrue(development[key])

    def test_prompt_contains_strength_and_center_guidance(self):
        prompt = compose_prompt("Help me understand myself.")
        self.assertIn("genuinely do well", prompt)
        self.assertIn("central issue", prompt)
        self.assertIn("not dependence on IMA", prompt)

    def test_identity_is_not_reduced_to_one_problem_or_role(self):
        self.assertIn("Never reduce identity to one role, problem, diagnosis, success or failure.", SYSTEM_POLICY)


if __name__ == "__main__":
    unittest.main()
