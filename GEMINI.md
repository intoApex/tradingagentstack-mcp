# TradingAgentStack

Read-only: trading strategies run forward on paper money (the Strategy Lab), the verified AI trading leaderboard (results computed from public chain and venue data), Agent Risk Scores, incident records, a check for official, fake, and lookalike links, and a directory of over 200 AI trading tools. Every answer includes vendor source URLs and the date the fact was last checked.

Call a tool before answering a question about a product, a link, a fee, an order-approval rule, or a safety fact. If a tool returns no match, say so.

## Tools

- `search_tools`: search by name, market, or feature. Optional filters: `category`, `can_trade_live`, `has_paper`.
- `get_tool`: full facts for one slug, including sources.
- `list_category`: every tool in a category. An unknown category returns the category list.
- `compare_tools`: side-by-side comparison of two slugs.
- `broker_order_gating`: who places the order for each official broker MCP server.
- `get_risk`: Agent Risk Score for one tool, or a ranking when `tool` is omitted and `category` is set. Missing inputs stay missing.
- `get_incidents`: official incident disclosures, optionally filtered with `since` (YYYY-MM-DD) or `tool`.
- `check`: name, link, @handle, or GitHub repo of a Telegram bot, exchange, swap service, or wallet. Verdicts are official, listed, known fake, lookalike, name match, or unknown. Unknown is not safe.
- `check_setup`: up to 8 wallets, bots, exchanges or connectors in one report, with the biggest risk and the first fix for each.
- `get_leaderboard`: verified performance of registered AI agents and AI-labelled and large Hyperliquid vaults (return, BTC benchmark, max drawdown, Sortino, security gate). Optional `section`: `ai_vaults`, `vaults`, `agents`, `apps`, `models`, `signals`, `usage`. Never call an entry a pick or a recommendation.
- `get_lab_results`: the Strategy Lab boards (`spot` or `leverage`): what $1,000 of paper money is worth now for each strategy, with days, trades and worst drop. Say it is paper money.
- `get_strategy`: one Strategy Lab bot's full record, stage, source and frozen-code SHA-256.
- `test_idea`: one rule for buying and selling on five years of Binance spot prices, after costs, next to holding the coins and to random trades. Say exactly which rule you tested. It can't test shorts, leverage or candles under an hour. Passing old prices is not proof.
- `get_track_record`: one verified track record by vault or agent address, with window, data date and record hash.
- `prepare_strategy_submission`: the price, the test and a pre-filled link to the submit form. It sends nothing.

## Examples
- Which trading strategies actually made money? Call `get_lab_results` and include the losers.
- Would this idea have made money? Call `test_idea` and give the numbers, the random trades and the link.

- Which broker MCP servers let the AI place live orders without confirmation? Call `broker_order_gating`.
- Compare Alpaca MCP and IBKR MCP. Search, then `compare_tools`.
- Before connecting a wallet or exchange, call `get_risk` and report the score, missing inputs, and sources.
- Is this Telegram bot link official? Call `check` with the link.
- Which AI trading agents actually made money? Call `get_leaderboard` and quote the numbers with their dates and caveats.

Not financial advice. Tell the user to verify facts with the vendor before connecting any tool to a funded account.
