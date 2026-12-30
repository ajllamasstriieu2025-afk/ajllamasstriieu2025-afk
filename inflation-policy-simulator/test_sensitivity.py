import unittest
from sensitivity import difference, contribution, MODEL


class SensitivityTests(unittest.TestCase):
    def test_reference(self):
        self.assertEqual(contribution(MODEL['reference']), 0)

    def test_same_input(self):
        self.assertEqual(difference(80, 80), 0)

    def test_swapping_reverses_change(self):
        self.assertAlmostEqual(difference(55, 80), -difference(80, 55))

    def test_adjacent_changes_add(self):
        self.assertAlmostEqual(difference(50, 75) + difference(75, 100), difference(50, 100))

    def test_range(self):
        for price in [20, 165, float('nan')]:
            with self.assertRaises(ValueError):
                contribution(price)
