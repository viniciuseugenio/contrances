import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Path
from sqlmodel import func, select

from app.db import SessionDep
from app.models.finances import Entry, EntryType
from app.schemas.entries import Entry as EntrySchema

router = APIRouter()


def get_following_months(start: date, count: int) -> list[date]:
    year, month = start.year, start.month
    months = [date(year, month, 1)]

    for _ in range(count):
        month += 1
        if month > 12:
            year, month = year + 1, 1
        months.append(date(year, month, 1))

    return months


@router.post("/entries/", tags=["entries"])
async def create_entry(entry: EntrySchema, session: SessionDep):
    db_entry = Entry.model_validate(entry)
    created = []

    if entry.repeat == "installments":
        entry_date = entry.date
        group_id = uuid.uuid4()
        amount = Decimal(entry.amount / entry.installments).quantize(entry.amount)
        following = get_following_months(entry_date, entry.installments - 1)

        for idx, month in enumerate(following):
            db_entry.date = month
            db_entry.installment_group_id = group_id
            db_entry.installment_number = idx + 1
            db_entry.amount = amount
            installment_entry = Entry.model_validate(db_entry)
            session.add(installment_entry)
            created.append(installment_entry)
    else:
        session.add(db_entry)
        created.append(db_entry)

    session.commit()

    for instance in created:
        session.refresh(instance)

    return db_entry


@router.get("/months/home-page/", tags=["summaries"])
async def get_home_page_months(session: SessionDep):
    months = get_following_months(date.today(), 5)
    response = []

    for idx, day in enumerate(months):
        entries = (
            select(Entry.type, func.sum(Entry.amount).label("total"))
            .where(Entry.date >= day)
            .group_by(Entry.type)
        )

        if idx < 5:
            next = months[idx + 1]
            entries = entries.where(Entry.date < next)

        day = day.strftime("%Y-%m")

        entries = dict(session.exec(entries).all())
        incomes = entries.get(EntryType.INCOME) or Decimal(0)
        expenses = entries.get(EntryType.EXPENSE) or Decimal(0)

        available = incomes - expenses
        response.append(
            {
                "date": day,
                "incomes": incomes,
                "expenses": expenses,
                "available": available,
            }
        )

    return response


@router.get("/months/{month}")
async def get_month(
    month: Annotated[
        str, Path(pattern=r"^\d{4}-(0[1-9]|1[0-2])$", examples=["2026-12"])
    ],
    session: SessionDep,
):
    date_obj = datetime.strptime(month, "%Y-%m").date()
    _, last_day = calendar.monthrange(date_obj.year, date_obj.month)
    last_day_month = date_obj.replace(day=last_day)
    entries = session.exec(
        select(Entry)
        .where(
            or_(
                Entry.date.between(date_obj, last_day_month),
                and_(Entry.repeat == Repeat.MONTHLY, Entry.date <= date_obj),
            )
        )
        .order_by(Entry.date)
    ).all()
    incomes = [e for e in entries if e.type == EntryType.INCOME]
    expenses = [e for e in entries if e.type == EntryType.EXPENSE]
    return {
        "incomes": incomes,
        "expenses": expenses,
    }
