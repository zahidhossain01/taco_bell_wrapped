"""Infer a JSON Schema from the merged orders file using genson.

Usage (from the project root):
    pip install genson
    python schema/infer_schema.py

Reads  2026_orders_merged.json  and writes  schema/orders.schema.json
The inferred schema is a starting point: review which fields are optional
(not in "required") and which are nullable (type includes "null").
"""
import json
from pathlib import Path

from genson import SchemaBuilder

INPUT_FILE = Path("2026_orders_merged.json")
OUTPUT_FILE = Path("schema") / "orders.schema.json"


def main():
    with INPUT_FILE.open("r", encoding="utf-8") as fh:
        data = json.load(fh)

    builder = SchemaBuilder()
    builder.add_schema({"type": "object", "properties": {}})
    builder.add_object(data)
    schema = builder.to_schema()

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_FILE.open("w", encoding="utf-8") as fh:
        json.dump(schema, fh, indent=2, ensure_ascii=False)

    n = len(data.get("orders", []))
    print(f"Inferred schema from {n} orders -> {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
