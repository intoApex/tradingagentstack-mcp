---
name: test-my-idea
description: Test a trading idea on five years of real crypto prices, after costs, next to holding the coins and to random trades. Use when someone asks whether a strategy, signal or indicator works or would have made money, or wants a quick backtest.
argument-hint: "[when to buy and when to sell, in your own words]"
---

# Test a trading idea

The idea: $ARGUMENTS

Use the `test_idea` tool of the TradingAgentStack server. It runs one rule on Binance spot prices from January 2022 to November 7, 2026, on the 20 most traded coins of each year (the ones that died are in) or on the coins the person names. A buy and a sell together cost 0.4%.

## 1. Turn the words into one rule

- Put the person's words into the fields yourself: `candles` (1h, 4h or 1d), `buy`, `sell`, and a stop, a target, a trailing stop or a longest time if they gave one. The tool's own description lists every word a rule may use.
- If a detail is missing, take the usual reading and say which one you took: RSI means rsi(14), "the 200-day average" means sma(200) on daily candles. Ask only if nothing says when to sell.
- It can't test bets on falling prices, borrowed money, candles under an hour, stocks, news, order books or funding. Say so, and stop there. Don't test something else in its place.

## 2. Run it once and tell them

In this order, in plain words:

1. The exact rule you tested.
2. The verdict in one sentence.
3. What $1,000 became after costs, and what holding the same coins made of it.
4. Luck: how many of the 200 sets of random trades did as well or better.
5. The weak spot: the worst drop, one year or three trades that made all of it, costs, or nearby numbers that lose.
6. The link to the page with the chart and the years.

How to say the verdicts:

- `lost_money`: no, not on these prices.
- `too_few_trades`: under 30 trades, nobody can tell.
- `no_better_than_luck`: it made money, and so did random trades.
- `fragile`: it made money, but it breaks when something small changes. Say what.
- `passed_old_prices`: old prices couldn't rule it out. That is not proof. Of 400 rules put together by pure chance, 3 passed too.

Never say that an idea works, and never tell the person to trade it.

## 3. If they want to change it

Test what they ask for and keep count: "this is the fourth version we tried". The best of many versions looks better than it is, because somebody picked it. Don't hunt for numbers that pass, and say so if you are asked to.

If they have a whole bot, `prepare_strategy_submission` makes a filled-in link to have it run every day on new prices. It sends nothing by itself.
