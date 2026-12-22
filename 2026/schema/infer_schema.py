"""Infer a JSON Schema from an orders JSON file using genson.

Usage (from the project root):
    pip install genson
    python schema/infer_schema.py
        -> 2026_orders_merged.json      => schema/orders.schema.json

    python schema/infer_schema.py 2026_orders_normalized.json schema/normalized.schema.json
        -> any input file               => any output file

The inferred schema is a starting point: review which fields are optional
(not in "required") and which are nullable (type includes "null").
"""
import json
import sys
from pathlib import Path

from genson import SchemaBuilder

DEFAULT_INPUT = Path("2026_orders_merged.json")
DEFAULT_OUTPUT = Path("schema") / "orders.schema.json"


def main():
    input_file = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_INPUT
    output_file = Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_OUTPUT

    with input_file.open("r", encoding="utf-8") as fh:
        data = json.load(fh)

    builder = SchemaBuilder()
    builder.add_schema({"type": "object", "properties": {}})
    builder.add_object(data)
    schema = builder.to_schema()

    output_file.parent.mkdir(parents=True, exist_ok=True)
    with output_file.open("w", encoding="utf-8") as fh:
        json.dump(schema, fh, indent=2, ensure_ascii=False)

    n = len(data.get("orders", [])) if isinstance(data, dict) else len(data)
    print(f"Inferred schema from {n} orders ({input_file}) -> {output_file}")


if __name__ == "__main__":
    main()
