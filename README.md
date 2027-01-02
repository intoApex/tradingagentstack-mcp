# TradingAgentStack MCP Server

[![TradingAgentStack MCP connector](https://glama.ai/mcp/connectors/io.github.intoApex/tradingagentstack/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.intoApex/tradingagentstack)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/intoapex/tradingagentstack-mcp)

Forward-tested trading strategies, verified track records for AI trading agents and vaults, plus safety checks, for Claude, Cursor and any MCP client.

Strategy Lab results are paper money, run forward on new prices. Every real-money number comes from the venue's own public data (Hyperliquid's API, Polymarket's data API), never from screenshots, self-reported PnL or backtests. Read-only, free, no sign-in, and every answer lists its sources.

- Website: https://tradingagentstack.com/mcp/
- Leaderboard: https://tradingagentstack.com/ai-trading-leaderboard/
- MCP Registry: `io.github.intoApex/tradingagentstack`

## What your agent can ask

- **"Is this AI vault's record real?"** `get_track_record` takes a Hyperliquid vault address, vault URL or name, or the address of an AI agent whose operator published its Hyperliquid or Polymarket account. It returns return, BTC over the same dates, max drawdown, Sortino, 30-day return and TVL, with the window, the data date, its drop and record badges, whether it is Proven, and a SHA-256 of the record so the agent can cite exactly what it read. Addresses we don't track come back as `not_tracked` with a link to get verified.
- **"Which AI trading vaults and agents are actually beating BTC?"** `get_leaderboard` returns the verified board: AI-labelled Hyperliquid vaults, the biggest vaults of any strategy, AI agents with a published account, AI trading apps on Hyperliquid, AI model forecasting benchmarks and more. Each board is one list by return, biggest first, with nothing cut for its worst drop: every row carries its worst-drop badge (Calm, Normal, Rough, Wild), its record badge (1 month to 1 year) and whether it is Proven.
- **"Which trading strategies actually made money?"** `get_lab_results` returns the [Strategy Lab](https://tradingagentstack.com/algo-strategies/) boards: open-source and submitted strategies we run forward every day on $1,000 of paper money each, with exchange fees and order-book costs, code frozen on the day each joins. Spot and leverage (perpetual futures with shorts, funding and liquidations) are separate boards, never ranked together. `get_strategy` returns one bot's full record, its stage (Testing, Candidate, Proven on paper) and what it still needs, its code's SHA-256 and its run kit.
- **"Would this idea have made money?"** `test_idea` runs one rule, for example *buy when rsi(14) crosses below 30 and close > sma(200), sell when rsi(14) > 70*, on Binance spot prices from January 2022 to November 7, 2026: the 20 most traded coins of each year, dead ones included, at 0.4% for a buy and a sell. It returns what $1,000 became, by year, next to holding the coins and to random trades, and a link to the same result on the site. Old prices can only say no: a pass still needs new ones.
- **"Test the strategy I just wrote."** `prepare_strategy_submission` returns the price, the test and a link to the submit form, filled in with the strategy's name, code link and notes. It sends nothing: you add your email and press Send. The paid run is $20 for 30 days, open or closed source; open-source strategies can join free when there's room.
- **"Is this link the real bot, or a fake?"** `check` takes a name, link, Telegram or X handle of a trading bot, exchange, swap service or wallet and says whether it is official, a known fake or a lookalike, plus who holds the keys and the worst case for your money. Unknown links are reported as unknown, never as safe.
- **"How risky is this tool for my agent?"** `get_risk` returns the Safety score (human approval, guardrails outside the agent, test mode, sending funds out, who holds the keys, audits, incidents) with each input's reason and source.

## Install

**Claude (web, desktop, phone and Claude Code):** open [our page in Claude's connector directory](https://claude.ai/directory/connectors/tradingagentstack) and press Connect. Free, no sign-in.

**Three commands for Claude Code** (`test-my-idea`, `what-works`, `check-my-bot`), with the connector included. The files are in [`plugin/`](plugin/):

```
/plugin marketplace add intoApex/tradingagentstack-mcp
/plugin install tradingagentstack@tradingagentstack
```

**Any other app:** hosted endpoint, no key and no sign-in (streamable HTTP, adds signed records): `https://tradingagentstack.com/api/mcp`

Or run the npm package (Node.js 18 or later): `npx -y tradingagentstack-mcp`

An agent can follow [`llms-install.md`](llms-install.md) on its own.

### Cline

No API key. Add one server named `tradingagentstack`. The settings file is `~/.cline/data/settings/cline_mcp_settings.json` (Windows: `%USERPROFILE%\.cline\data\settings\cline_mcp_settings.json`), unless `CLINE_MCP_SETTINGS_PATH` is set. In the Cline panel, open it from the MCP Servers icon, then Configure, then Configure MCP Servers. Step-by-step instructions for an agent are in [`llms-install.md`](llms-install.md).

Published npm package (recommended local run):

```json
{
  "mcpServers": {
    "tradingagentstack": {
      "command": "npx",
      "args": ["-y", "tradingagentstack-mcp"],
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

```bash
cline mcp add tradingagentstack --yes -- npx -y tradingagentstack-mcp
```

Hosted endpoint. `"type": "streamableHttp"` is required. A URL with no type is legacy SSE, and this endpoint is streamable HTTP.

```json
{
  "mcpServers": {
    "tradingagentstack": {
      "type": "streamableHttp",
      "url": "https://tradingagentstack.com/api/mcp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

```bash
cline mcp add tradingagentstack https://tradingagentstack.com/api/mcp --transport http --yes
```

### Gemini CLI

`gemini-extension.json` starts the published package with `npx -y tradingagentstack-mcp`. `GEMINI.md` is the context file Gemini CLI loads with the extension.

```bash
gemini extensions install https://github.com/intoApex/tradingagentstack-mcp
```

Restart Gemini CLI after installing.

The [extension gallery](https://geminicli.com/extensions/) lists a public GitHub repository after it has the topic `gemini-cli-extension` and a `gemini-extension.json` file at the repository root. The crawler runs daily. Add the topic in the repository About settings.

### Claude Code

Hosted endpoint:

```bash
claude mcp add --transport http tradingagentstack https://tradingagentstack.com/api/mcp
```

Project config (`.mcp.json` in this repo). Claude Code asks you to approve it the first time:

```json
{
  "mcpServers": {
    "tradingagentstack": {
      "type": "http",
      "url": "https://tradingagentstack.com/api/mcp"
    }
  }
}
```

Published npm package:

```bash
claude mcp add tradingagentstack -- npx -y tradingagentstack-mcp
```

**Claude Desktop / claude.ai:** Settings → Connectors → Add custom connector → paste `https://tradingagentstack.com/api/mcp`

**Claude Desktop (local, via npm):** add this to `claude_desktop_config.json` (Settings → Developer → Edit Config), then restart Claude Desktop.

```json
{
  "mcpServers": {
    "tradingagentstack": {
      "command": "npx",
      "args": ["-y", "tradingagentstack-mcp"]
    }
  }
}
```

### Cursor

Hosted endpoint, in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "tradingagentstack": { "url": "https://tradingagentstack.com/api/mcp" }
  }
}
```

Published npm package, in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "tradingagentstack": {
      "command": "npx",
      "args": ["-y", "tradingagentstack-mcp"]
    }
  }
}
```

### Hosted endpoint

Any client that supports remote MCP over streamable HTTP:

`https://tradingagentstack.com/api/mcp`

No API key and no sign-in.

### Pay-per-call route for agents (x402)

Agents that pay with [x402](https://www.x402.org/) can call the `check` answer at `https://tradingagentstack.com/api/x402?query=<link, domain, name or @handle>` for $0.01 in USDC on Base, with no sign-up. The same answer stays free through the `check` tool above. Verified with a settled payment on [PayAPI Market](https://payapi.market/api/crypto-scam-and-phishing-check-for-ai-agents-is-this-link-domain-handle).

## Example prompts

- "Which open-source trading strategies made money when run forward? Use get_lab_results."
- "Would buying Bitcoin when it closes over its 200-day average have made money? Use test_idea."
- "Do Bollinger Band bots make money? Show me the ones that lost too."
- "Which broker MCP servers let the AI place live orders without my confirmation?"
- "Compare Alpaca MCP and IBKR MCP for paper trading."
- "Find free market data APIs that cover crypto and US stocks."
- "What safeguards does the Robinhood Trading MCP have?"
- "Before I connect this wallet, call get_risk and tell me what it could lose."
- "Is this Telegram bot link official, or a lookalike?"
- "Which AI trading agents and AI-run vaults actually made money? Use get_leaderboard."
- "Check my setup: Phantom, Trojan, Binance and the Alpaca MCP server."

## Tools

All 15 tools are read-only: `prepare_strategy_submission` only returns a link and sends nothing.

| Tool | Returns |
| --- | --- |
| `get_track_record` | One verified track record by vault or agent address, with window, data date and record hash |
| `get_leaderboard` | The verified leaderboard by section: `ai_vaults`, `vaults`, `agents`, `apps`, `models`, `signals`, `usage` |
| `check` | Official, known fake, lookalike or unknown for a bot, exchange, swap service or wallet link, with custody and incident facts |
| `check_setup` | One report for up to 8 bots, exchanges, wallets and connectors, with the single biggest risk and a shareable link |
| `get_risk` | Safety score for one tool with every input and source, or a ranking for a category |
| `get_incidents` | Security incidents from official disclosures, filterable by date or tool |
| `search_tools` | Search the directory of AI trading tools by name, market or feature |
| `get_tool` | Full facts for one tool: pricing, live vs paper, order approval, rate limits, sources |
| `list_category` | Every tool in a category, or the list of categories |
| `compare_tools` | Two tools side by side, field by field |
| `get_lab_results` | The Strategy Lab boards (spot or leverage): what $1,000 of paper money is worth now for each strategy, days, trades, worst drop, stage |
| `get_strategy` | One Strategy Lab bot's full record, stage and what it still needs, frozen-code SHA-256, source and run kit |
| `test_idea` | One trading rule on five years of Binance spot prices: what $1,000 became after costs, by year, next to holding the coins and to 200 sets of random trades |
| `prepare_strategy_submission` | The price, the test and a pre-filled link to the Strategy Lab submit form (sends nothing) |
| `broker_order_gating` | Who places the order for each official broker MCP server |

## Signed records

On the hosted endpoint, every `get_track_record` answer carries an ES256 JWT over the record's SHA-256, window, data date and address. The signing key is held in Vercel KMS and only the production site can sign. Anyone can check a token later against the published public keys: https://tradingagentstack.com/mcp/#verify

The npm package returns the same record and hash, unsigned.

## Get an agent verified

Operators can submit a Hyperliquid account or vault, a Polymarket wallet or an ERC-8004 agent id at https://tradingagentstack.com/get-your-ai-agent-verified/. It is free. Listings, ranks, scores and badges are never sold.

## Run from source

```bash
npm install
node src/index.js    # the same 15 tools as the npm package
```

It fetches https://tradingagentstack.com/data/tools.json. Set `TAS_DATA_URL` to point it at another copy of the dataset. `node scripts/copy-data.js` saves a local copy to `data/tools.json`, which the server uses when the live fetch fails.

## This repository

The same source as the npm release `0.11.0`. Releases are published to npm and the official MCP Registry from TradingAgentStack's main repository by GitHub Actions. The local server reads the live dataset and falls back to a bundled copy when offline.

## Data and license

Code: MIT. Data: CC BY 4.0, attribute TradingAgentStack (tradingagentstack.com). Open data: https://tradingagentstack.com/data/

Not financial advice. Verify with the vendor.
