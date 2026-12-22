"""Pydantic models describing the Taco Bell order JSON (2026_orders_merged.json).

Models forbid unknown fields on purpose, so validate_orders.py will tell you if
the data contains something these models do not describe yet. If you would
rather be lenient, change extra="forbid" to extra="ignore" in BASE_CONFIG.

Requires: pip install pydantic
"""
from __future__ import annotations

from datetime import datetime
from typing import Annotated, Any, List, Literal, Optional, Union

from pydantic import BaseModel, ConfigDict, Field

BASE_CONFIG = ConfigDict(extra="forbid", populate_by_name=True)


class Model(BaseModel):
    model_config = BASE_CONFIG


# ---- images / catalog ------------------------------------------------------

class Image(Model):
    alt: Optional[str] = None
    key: Optional[str] = None
    url: Optional[str] = None
    primary: Optional[bool] = None


class OrderProduct(Model):
    productCode: str
    primaryImage: Optional[Image] = None


class OrderVariant(Model):
    variantCode: str
    name: Optional[str] = None
    primaryImage: Optional[Image] = None


class OrderBundle(Model):
    bundleCode: str
    name: str
    primaryImage: Optional[Image] = None


class OrderConfiguredProduct(Model):
    name: str
    orderProduct: OrderProduct
    orderVariant: Optional[OrderVariant] = None


class OrderConfiguredChoice(Model):
    orderConfiguredProduct: OrderConfiguredProduct


class OrderConfiguredBundle(Model):
    orderBundle: OrderBundle
    orderConfiguredChoices: List[OrderConfiguredChoice] = []


# ---- line items (union discriminated by __typename) ------------------------

class ProductLineItem(Model):
    typename: Literal["OrderProductLineItem"] = Field(alias="__typename")
    quantity: int
    name: str
    lineItemId: str
    orderConfiguredProduct: OrderConfiguredProduct


class BundleLineItem(Model):
    typename: Literal["OrderBundleLineItem"] = Field(alias="__typename")
    quantity: int
    name: str
    lineItemId: str
    orderConfiguredBundle: OrderConfiguredBundle


LineItem = Annotated[Union[ProductLineItem, BundleLineItem], Field(discriminator="typename")]


# ---- money / loyalty -------------------------------------------------------

class Money(Model):
    amount: int  # minor units (cents): 1021 == $10.21
    currencyCode: str


class EarnedSource(Model):
    title: str
    value: str
    rawValue: float


class LoyaltyPoints(Model):
    burned: int
    earned: int
    earnedSources: List[EarnedSource] = []


class LoyaltyMetrics(Model):
    points: LoyaltyPoints


# ---- store -----------------------------------------------------------------

class Address(Model):
    address1: str
    address2: Optional[str] = None
    city: str
    countryCode: str
    phone: Optional[str] = None
    postalCode: str
    state: str


class OrderStore(Model):
    storeNumber: str
    timezone: str  # IANA name, e.g. "America/Los_Angeles"
    autoCheckIn: Optional[bool] = None
    address: Address


class InAppResolution(Model):
    submissionDate: Optional[datetime] = None
    offerDate: Optional[datetime] = None


# ---- order -----------------------------------------------------------------

class Order(Model):
    typename: Literal["CustomerOrder"] = Field(alias="__typename")
    orderId: str
    orderNumber: str
    orderTime: datetime  # UTC ("...Z" in the raw data)
    orderType: str
    status: str
    authorizedLoyaltyMetrics: Optional[LoyaltyMetrics] = None
    total: Money
    lineItems: List[LineItem]
    inStoreOrderId: Optional[str] = None
    orderStore: OrderStore
    occasion: Optional[str] = None
    refunds: List[Any] = []
    inAppResolution: Optional[InAppResolution] = None


class OrdersFile(Model):
    orders: List[Order]


if __name__ == "__main__":
    import json

    print(json.dumps(OrdersFile.model_json_schema(), indent=2))
