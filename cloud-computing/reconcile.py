"""Reconcile two sanitized results without connecting to Azure."""
from pathlib import Path
import json


def reconcile(local, azure):
    if local.keys() != azure.keys():
        raise ValueError("Region lists differ")
    for region in local:
        if local[region] != azure[region]:
            raise ValueError(f"Mismatch in {region}")
    totals = {k: sum(row[k] for row in azure.values())
              for k in ("orders", "units", "revenue_cents")}
    if totals != {"orders": 1200, "units": 12600, "revenue_cents": 34878200}:
        raise ValueError(f"Unexpected totals {totals}")
    return totals


if __name__ == "__main__":
    data = json.loads(Path(__file__).with_name("regional_totals.json").read_text())
    print(reconcile(data["local"], data["azure"]))
