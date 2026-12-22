import json
from datetime import datetime
from pathlib import Path

DATA_DIR = Path("2026_data")
OUTPUT_FILE = Path("2026_orders_merged.json")


def find_edges(obj):
    """Locate the 'edges' list: top level, or nested (e.g. under 'data')."""
    if isinstance(obj, dict):
        if isinstance(obj.get("edges"), list):
            return obj["edges"]
        for value in obj.values():
            found = find_edges(value)
            if found is not None:
                return found
    elif isinstance(obj, list):
        for value in obj:
            found = find_edges(value)
            if found is not None:
                return found
    return None


def parse_time(order):
    # orderTime looks like "2026-12-20T03:43:41.940Z"
    return datetime.fromisoformat(order["orderTime"].replace("Z", "+00:00"))


def main():
    if not DATA_DIR.is_dir():
        raise SystemExit(f"Data directory not found: {DATA_DIR}")

    files = sorted(DATA_DIR.glob("*.json"))
    if not files:
        raise SystemExit(f"No .json files in {DATA_DIR}")

    orders = []
    for f in files:
        with f.open("r", encoding="utf-8") as fh:
            data = json.load(fh)
        edges = find_edges(data)
        if edges is None:
            raise SystemExit(f"No 'edges' list found in {f}")
        # unwrap: keep the full node content, drop 'cursor' and the 'node' wrapper
        nodes = []
        for edge in edges:
            if "node" not in edge:
                raise SystemExit(f"Edge without 'node' in {f}: keys={list(edge)}")
            nodes.append(edge["node"])
        print(f"{f.name}: {len(nodes)} orders")
        orders.extend(nodes)

    total_before = len(orders)

    # dedupe by orderId (keep first occurrence)
    seen = set()
    unique = []
    for order in orders:
        oid = order.get("orderId")
        if oid in seen:
            continue
        seen.add(oid)
        unique.append(order)
    dupes = total_before - len(unique)

    # newest first
    unique.sort(key=parse_time, reverse=True)

    with OUTPUT_FILE.open("w", encoding="utf-8") as fh:
        json.dump({"orders": unique}, fh, indent=2, ensure_ascii=False)

    print(f"Total read: {total_before}, duplicates removed: {dupes}, written: {len(unique)}")
    if unique:
        print(f"Newest: {unique[0]['orderTime']}  Oldest: {unique[-1]['orderTime']}")
    print(f"Wrote {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
