---
name: check-my-bot
description: Check a trading bot, exchange, wallet or connector before giving it money or API keys. Says whether a link is the real one or a fake, who holds the keys, the worst case, past hacks, and what its record shows. Also reads a bot's own code. Use when someone names a bot or pastes a link and asks if it is safe, real, a scam or profitable, or asks for a look at their own bot.
argument-hint: "[a name, a link, an address, everything you use, or your bot's code]"
---

# Check a bot before it gets money or keys

What to check: $ARGUMENTS

Never ask for an API key, a seed phrase or a password. If one turns up in the message or in a file, don't repeat it, and tell the person to replace it.

## A name or a link

1. `check` for one service, `check_setup` for several at once.
2. If it is a strategy, `get_strategy`. If it is a vault or an agent with an address, `get_track_record`.
3. Answer in this order: real, fake or unknown. The worst case for their money, in one sentence. Who holds the keys. Hacks in the last year. What its record shows, if there is one. The first thing to fix.

Unknown means that nobody checked it. It never means safe.

## Their own bot

Read the code they gave you and say in plain words when it buys and when it sells. Then look for what usually goes wrong:

- It looks at prices it couldn't have known yet, for example `shift(-1)`, or an average over the whole file.
- It buys more as the price falls, with nothing that stops it.
- It trades many times a day. Costs take most of that.
- It has no stop, or a stop so close that noise triggers it.
- Its numbers were tuned on the same prices it is judged on.

If its entry and exit fit into one rule, run that with `test_idea` and say what you left out. To have the whole bot run every day on new prices, `prepare_strategy_submission` makes a filled-in link. It sends nothing by itself.

Give facts and weak spots. Don't say a bot is safe, and don't tell the person to fund it.
