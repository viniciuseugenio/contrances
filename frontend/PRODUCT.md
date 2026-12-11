# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person, the builder, and possibly their household. They use it as their own finance tool. They open it to record what they spent and earned, and above all to see what they already owe in the coming months.

## Product Purpose

Contrances is a personal finance tracker. It records day-to-day finances, but its main job is to project payment installments (parcelas) into future months. The user should be able to see clearly what is already committed and what is waiting for them month by month. It succeeds when the user can open it and quickly answer: "How much do I already owe next month, and in the months after that?"

## Positioning

A generic expense tracker looks back at money already spent. Contrances looks forward: installment purchases are expanded across the months they will hit, so the future reads as a timeline of known commitments instead of a single running balance.

## Operating Context

- Used alone or within a household, on the user's own schedule (no team workflows).
- Installment payments, often credit-card purchases split into N monthly parcelas, are a key thing it tracks.

## Capabilities and Constraints

- Interface language: English.
- Currency: Brazilian real (BRL, R$). Format amounts using Brazilian conventions.
- Core capability: project installment payments across future months.
- Also: general tracking of personal finances (expenses and income).
- Open decisions: backend and persistence (this directory holds only the frontend), authentication, multi-user household sharing, and data import (bank or card statements).

## Evidence on Hand

None yet. The repository is a fresh scaffold. There is no real data, sample statements, or screenshots. Future work must not invent balances, bank integrations, or users.

## Product Principles

1. The future comes first. Upcoming commitments are the main view; history is supporting context.
2. One glance per month. The main question for any month should be answerable without digging.
3. Installments are first-class. A purchase in N parcelas is one thing with a visible schedule, not N unrelated rows.
4. Built for one person. Keep it personal and lightweight, with no enterprise ceremony.
