# TradingAgentStack for Claude

Three commands for people who trade with bots, or are thinking about it.

| Command | What you get |
| --- | --- |
| `/tradingagentstack:test-my-idea` | Say when you would buy and when you would sell. It runs on five years of real crypto prices, after costs, next to holding the coins and to 200 sets of random trades. |
| `/tradingagentstack:what-works` | Which public bots are up on paper money and which vaults are up with real money, with the losers counted. |
| `/tradingagentstack:check-my-bot` | Is this link the real bot, who holds the keys, was it hacked, what does its record show. Or a look at your own bot's code. |

You can also just ask. For example:

- "Would buying Bitcoin when it closes over its 200-day average have made money?"
- "Which trading strategies actually made money, and how many lost?"
- "Is t.me/solana_trojanbot the real Trojan bot?"

## What it does and doesn't do

- It adds one remote MCP server, `https://tradingagentstack.com/api/mcp`, run by [TradingAgentStack](https://tradingagentstack.com). Free, no account, no API key.
- All of its tools are read-only. It can't trade, move money or change anything, on your computer or anywhere else.
- It runs nothing on your computer: no scripts, no hooks, no packages.
- What goes to the server: the names, links or trading rules you ask about. We count which tool was used and by which app. We don't store what was asked. [Privacy](https://tradingagentstack.com/privacy/)
- Code you ask Claude to look at stays in your conversation. If one rule from it is tested, that rule is sent.
- It never asks for keys, seed phrases or passwords.

Results on old prices and on paper money are not a promise, and nothing here is financial advice.

## Install in Claude Code

```
/plugin marketplace add intoApex/tradingagentstack-mcp
/plugin install tradingagentstack@tradingagentstack
```

Questions: hello@tradingagentstack.com
