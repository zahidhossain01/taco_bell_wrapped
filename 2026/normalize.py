"""Normalize 2026_orders_merged.json into a website-friendly JSON file.

Usage:
    python normalize.py

Reads   2026_orders_merged.json
Writes  2026_orders_normalized.json   ->  {"orders": [...]}

What it does:
  - validates every order with the Pydantic models (fails loudly on surprises)
  - converts orderTime (UTC) to the store's local timezone and writes it as an
    ISO 8601 string WITH the UTC offset, e.g. "2026-12-19T19:43:41.940000-08:00"
    (also keeps the original UTC instant as orderTimeUtc)
  - total: keeps cents as an int and adds a dollars float
  - keeps all store info (address, phone, timezone) untouched
  - keeps loyalty points, refunds and inAppResolution
  - simplifies line items: bundles list their chosen products; only the main
    image url is kept (as imageUrl), alt text and extra image blocks are dropped

On Windows, zoneinfo needs the tzdata package:  pip install tzdata
"""
import json
from datetime import timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from models import (
    BundleLineItem,
    Order,
    OrderConfiguredProduct,
    ProductLineItem,
)

INPUT_FILE = Path("2026_orders_merged.json")
OUTPUT_FILE = Path("2026_orders_normalized.json")


def iso_utc(dt):
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def to_local_iso(dt, tz):
    """Convert an optional datetime to an ISO string in tz (keeps the offset)."""
    if dt is None:
        return None
    return dt.astimezone(tz).isoformat()


def product_image_url(p: OrderConfiguredProduct):
    """Product image url, falling back to the variant image, else None."""
    if p.orderProduct.primaryImage and p.orderProduct.primaryImage.url:
        return p.orderProduct.primaryImage.url
    if p.orderVariant and p.orderVariant.primaryImage and p.orderVariant.primaryImage.url:
        return p.orderVariant.primaryImage.url
    return None


def product_summary(p: OrderConfiguredProduct):
    return {
        "name": p.name,
        "productCode": p.orderProduct.productCode,
        "variantCode": p.orderVariant.variantCode if p.orderVariant else None,
        "variantName": (p.orderVariant.name or None) if p.orderVariant else None,
        "imageUrl": product_image_url(p),
    }


def normalize_line_item(item):
    if isinstance(item, ProductLineItem):
        return {
            "type": "product",
            "lineItemId": item.lineItemId,
            "name": item.name,
            "quantity": item.quantity,
            "product": product_summary(item.orderConfiguredProduct),
        }
    if isinstance(item, BundleLineItem):
        bundle = item.orderConfiguredBundle
        return {
            "type": "bundle",
            "lineItemId": item.lineItemId,
            "name": item.name,
            "quantity": item.quantity,
            "bundleCode": bundle.orderBundle.bundleCode,
            "imageUrl": bundle.orderBundle.primaryImage.url if bundle.orderBundle.primaryImage else None,
            "choices": [
                product_summary(c.orderConfiguredProduct)
                for c in bundle.orderConfiguredChoices
            ],
        }
    raise TypeError(f"Unknown line item type: {type(item)}")


def normalize_order(order: Order, raw: dict):
    store = order.orderStore
    local_tz = ZoneInfo(store.timezone)
    local_time = order.orderTime.astimezone(local_tz)

    loyalty = None
    if order.authorizedLoyaltyMetrics:
        pts = order.authorizedLoyaltyMetrics.points
        loyalty = {
            "burned": pts.burned,
            "earned": pts.earned,
            "earnedSources": [s.model_dump() for s in pts.earnedSources],
        }

    resolution = None
    if order.inAppResolution:
        res = order.inAppResolution
        resolution = {
            "submissionDate": to_local_iso(res.submissionDate, local_tz),
            "offerDate": to_local_iso(res.offerDate, local_tz),
        }

    return {
        "orderId": order.orderId,
        "orderNumber": order.orderNumber,
        "inStoreOrderId": order.inStoreOrderId,
        "orderTime": local_time.isoformat(),      # local time with UTC offset
        "orderTimeUtc": iso_utc(order.orderTime),  # same instant in UTC
        "timezone": store.timezone,
        "orderType": order.orderType,
        "occasion": order.occasion,
        "status": order.status,
        "total": {
            "cents": order.total.amount,
            "dollars": order.total.amount / 100,
            "currencyCode": order.total.currencyCode,
        },
        "loyalty": loyalty,
        "store": store.model_dump(),  # full store info incl. address and phone
        "lineItems": [normalize_line_item(li) for li in order.lineItems],
        "refunds": order.refunds,
        "inAppResolution": resolution,
    }


def main():
    with INPUT_FILE.open("r", encoding="utf-8") as fh:
        data = json.load(fh)
    raw_orders = data["orders"] if isinstance(data, dict) else data

    normalized = []
    for raw in raw_orders:
        order = Order.model_validate(raw)
        normalized.append(normalize_order(order, raw))

    # newest first (ISO strings with offsets: sort on the UTC instant)
    normalized.sort(key=lambda o: o["orderTimeUtc"], reverse=True)

    with OUTPUT_FILE.open("w", encoding="utf-8") as fh:
        json.dump({"orders": normalized}, fh, indent=2, ensure_ascii=False)

    print(f"Wrote {len(normalized)} orders to {OUTPUT_FILE}")
    if normalized:
        print(f"Newest: {normalized[0]['orderTime']}")
        print(f"Oldest: {normalized[-1]['orderTime']}")


if __name__ == "__main__":
    main()
