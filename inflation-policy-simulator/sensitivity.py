"""Compare oil input values in a fitted classroom model, in percentage points."""
import argparse
import json
from pathlib import Path

MODEL = json.loads(Path(__file__).with_name("model.json").read_text())


def contribution(price):
    if not 30 <= price <= 140:
        raise ValueError("Choose an oil input between 30 and 140 for this example.")
    x = (price - MODEL["reference"]) / MODEL["scale"]
    return MODEL["linear"] * x + MODEL["quadratic"] * x ** 2


def difference(start, end):
    """Hold other inputs fixed. This is a prediction difference, not a causal effect."""
    return contribution(end) - contribution(start)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--start', type=float, default=75)
    parser.add_argument('--end', type=float, default=100)
    args = parser.parse_args()
    try:
        change = difference(args.start, args.end)
    except ValueError as error:
        parser.error(str(error))
    print(f"Oil input {args.start:g} → {args.end:g}")
    print(f"Change in fitted inflation {change:+.3f} percentage points")
    print("Other inputs held fixed. Classroom model only.")
    print("Oil input    Change vs. starting point (pp)")
    for price in range(30, 141, 5):
        delta = difference(args.start, price)
        size = round(abs(delta) * 28)
        left, right = ('─' * size, '') if delta < 0 else ('', '─' * size)
        print(f"{price:>4}  {delta:>+8.3f}   {left:>25}│{right}")
