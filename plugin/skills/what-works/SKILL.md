---
name: what-works
description: See which trading strategies, bots and vaults actually made money. Public bots run forward every day on paper money, and real-money vaults are counted from the exchange's own data, the losers included. Use when someone asks which strategy, bot, copy trader or vault works, is profitable or is the best right now.
argument-hint: "[a kind of strategy, a coin or an exchange, if you have one in mind]"
---

# What actually made money

The question: $ARGUMENTS

Two different things, never mixed in one list:

- **Paper money:** `get_lab_results`. Public and submitted bots, each with $1,000 of paper money, run forward on new prices every day with costs. Use the spot board unless the person asks for leverage.
- **Real money:** `get_leaderboard` (`vaults`, `ai_vaults` or `agents`), counted from the exchange's public data.

## What to do

1. If it's clear which of the two they want, get that one. If not, get both, five rows each.
2. Show one small table per kind. Paper: name, what $1,000 is worth after costs, days, trades, worst drop. Real money: name, return, Bitcoin over the same days, worst drop, length of the record. Link every name to its page.
3. Say how many were tested and how many are up. Most lose, and that is often the real answer.
4. Look up the one or two at the top with `get_strategy` or `get_track_record`, and pass on their `cautions` or flags: a short record, one day that made all the profit, no trade for weeks.

## How to say it

- Under 30 days or under 30 trades is not a record yet. Say so next to the number.
- "Made money so far", with the dates. Never "the best bot" or "a safe choice".
- Don't tell the person what to buy, copy or deposit into. If they ask, give the numbers, the weak spots and what the record doesn't show.
