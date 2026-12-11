from collections import defaultdict
from datetime import date

from fastapi import APIRouter
from sqlmodel import select

from app.db import SessionDep
from app.models.finances import Expense, Income

router = APIRouter()


def get_following_months(start: date, count: int) -> list[date]:
    year, month = start.year, start.month
    months = [date(year, month, 7)]

    for _ in range(count):
        month += 1
        if month > 12:
            year, month = year + 1, 1
        months.append(date(year, month, 7))

    return months


@router.post("/incomes/", tags=["incomes"])
async def create_income(income: Income, session: SessionDep):
    session.add(income)
    session.commit()
    session.refresh(income)
    return income


@router.post("/expenses/", tags=["expenses"])
async def create_expense(expense: Expense, session: SessionDep):
    session.add(expense)
    session.commit()
    session.refresh(expense)
    return expense


@router.get("/months/home-page/", tags=["expenses"])
async def get_home_page_months(session: SessionDep):
    months = get_following_months(date.today(), 5)
    response = defaultdict(lambda: {"expenses": [], "incomes": []})

    for idx, day in enumerate(months):
        expenses = select(Expense.amount).where(Expense.date >= day)
        incomes = select(Income.amount).where(Income.date >= day)

        if idx < 5:
            next = months[idx + 1]
            expenses.where(Expense.date <= next)
            incomes.where(Income.date <= next)

        day = day.strftime("%Y-%m")
        expenses = session.exec(expenses).all()
        response[day]["expenses"] = expenses

        incomes = session.exec(incomes).all()
        response[day]["incomes"] = incomes

    return response
