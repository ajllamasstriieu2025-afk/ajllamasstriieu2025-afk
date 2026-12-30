"""Build the oil-price sensitivity example from a local copy of the course CSV."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np

CONTROLS = ("interest_rate", "gdp_growth", "unemployment_rate", "money_supply_m2",
            "exchange_rate_usd", "food_price_index", "supply_chain_index")


def fit(source):
    with open(source, encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    # Several observations share the same country and month. Hold out whole months.
    months = [r['date'] for r in rows]
    train = np.array([m < '2024-01' for m in months])
    check = np.array(['2024-01' <= m < '2025-01' for m in months])
    if not train.any() or not check.any():
        raise ValueError('Expected observations before 2024 and during 2024')
    countries = sorted(set(r['country'] for r in rows))
    indicators = np.array([[r['country'] == c for c in countries[1:]] for r in rows])
    controls = np.array([[float(r[k]) for k in CONTROLS] for r in rows])
    oil = np.array([float(r['oil_price']) for r in rows])
    actual = np.array([float(r['inflation_rate']) for r in rows])
    centered = (oil - 75) / 10
    basic = np.column_stack([np.ones(len(rows)), controls, indicators])
    full = np.column_stack([basic, centered, centered ** 2])

    def evaluate(x):
        coef = np.linalg.lstsq(x[train], actual[train], rcond=None)[0]
        error = np.abs(actual[check] - x[check] @ coef).mean()
        return coef, float(error)

    _, baseline_error = evaluate(basic)
    weights, full_error = evaluate(full)
    # At a fixed profile, the other terms cancel when comparing two prices.
    return dict(reference=75, scale=10, linear=float(weights[-2]), quadratic=float(weights[-1]),
                train_rows=int(train.sum()), evaluation_rows=int(check.sum()),
                country_months=len({(r['country'], r['date']) for r in rows}),
                mae_without_oil=baseline_error, mae_with_oil=full_error)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv', type=Path)
    args = parser.parse_args()
    print(json.dumps(fit(args.csv), indent=2))
