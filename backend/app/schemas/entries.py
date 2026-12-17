from datetime import date
from decimal import Decimal

from pydantic import BaseModel
from sqlmodel import Field

from app.models.finances import EntryType, Repeat


class Entry(BaseModel):
    type: EntryType = Field(default=EntryType.EXPENSE)
    description: str
    amount: Decimal
    date: date
    category: str | None = None
    repeat: Repeat | None = None
    installments: int | None = None
    until: date | None = None
    interval_months: int | None = None
