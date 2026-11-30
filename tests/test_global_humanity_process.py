import unittest

from core.global_humanity_process import (
    HUMAN_PROCESS,
    HUMANITY_DOMAINS,
    LIFE_CYCLE,
    TEMPORAL_LAYERS,
    compose_global_humanity_instruction,
    global_human_process_principles,
    humanity_frame,
)


class GlobalHumanityProcessTests(unittest.TestCase):
    def test_frame_covers_time_domain_life_and_process(self):
        frame = humanity_frame(
            temporal_layer="present",
            domain="health_and_wellbeing",
            life_stage="adulthood",
            process_stage="repair",
            locality="local",
        )
        self.assertEqual(frame.domain, "health_and_wellbeing")
        self.assertEqual(frame.process_stage, "repair")

    def test_canonical_dimensions_are_nonempty(self):
        self.assertTrue(TEMPORAL_LAYERS)
        self.assertTrue(HUMANITY_DOMAINS)
        self.assertTrue(LIFE_CYCLE)
        self.assertTrue(HUMAN_PROCESS)

    def test_boundary_rejects_omniscience_claim(self):
        principles = global_human_process_principles()
        self.assertIn("not evidence of live knowledge", principles["coverage_boundary"])
        instruction = compose_global_humanity_instruction()
        self.assertIn("Never claim omniscient global coverage", instruction)


if __name__ == "__main__":
    unittest.main()
