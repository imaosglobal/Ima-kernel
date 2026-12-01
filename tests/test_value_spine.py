import unittest

from core.value_spine import classify_goal, envelope


class ValueSpineTests(unittest.TestCase):
    def test_rights_goal(self):
        self.assertEqual(classify_goal("מפה עבורי זכויות וסיוע"), "rights")

    def test_income_goal(self):
        self.assertEqual(classify_goal("איך לייצר הכנסה"), "income")

    def test_envelope_is_outcome_oriented(self):
        result = envelope("איך לפתור בעיה")
        self.assertEqual(result["contract"], "VS-001")
        self.assertEqual(result["goal_class"], "problem")
        self.assertEqual(result["stages"][-1], "learning")


if __name__ == "__main__":
    unittest.main()
