from datetime import date
from decimal import Decimal
from enum import Enum

from sqlmodel import Field, SQLModel


class Repeat(str, Enum):
    ONE_OFF = "one_off"
    INSTALLMENTS = "installments"
    MONTHLY = "monthly"
    EVERY_N_MONTHS = "every_n_months"


class Expense(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    description: str
    amount: Decimal = Field(default=0, max_digits=12, decimal_places=2)
    date: date = Field(default_factory=lambda: date.today())
    category: str | None
    repeat: Repeat | None = Field(default=Repeat.ONE_OFF)
    installments: int | None = None
    until: date | None = None
    interval_months: int | None = None


class Income(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    description: str
    amount: Decimal = Field(default=0, max_digits=12, decimal_places=2)
    date: date = Field(default_factory=lambda: date.today())
    repeat: Repeat | None = Field(default=Repeat.ONE_OFF)
    interval_months: int | None = None
    until: date | None = None
