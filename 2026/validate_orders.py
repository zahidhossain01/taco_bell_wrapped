"""Validate 2026_orders_merged.json against the Pydantic models in models.py.

Usage:
    python validate_orders.py [path/to/orders.json]

Prints a summary and every validation error (with the order id and field path).
Exit code is 1 if any order fails.
"""
import json
import sys
from collections import Counter
from pathlib import Path

from pydantic import ValidationError

from models import Order

DEFAULT_FILE = Path("2026_orders_merged.json")


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_FILE
    with path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)

    raw_orders = data["orders"] if isinstance(data, dict) else data

    ok = 0
    failed = 0
    error_kinds = Counter()
    for i, raw in enumerate(raw_orders):
        try:
            Order.model_validate(raw)
            ok += 1
        except ValidationError as e:
            failed += 1
            oid = raw.get("orderId", f"index {i}") if isinstance(raw, dict) else f"index {i}"
            print(f"\nINVALID order {oid}:")
            for err in e.errors():
                loc = ".".join(str(p) for p in err["loc"])
                print(f"  - {loc}: {err['msg']} ({err['type']})")
                error_kinds[(err["type"], loc)] += 1

    print(f"\n{ok} valid, {failed} invalid, {len(raw_orders)} total")
    if error_kinds:
        print("\nMost common problems:")
        for (etype, loc), count in error_kinds.most_common(10):
            print(f"  {count:4d}x  {etype}  at  {loc}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
