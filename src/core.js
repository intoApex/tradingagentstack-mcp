// TradingAgentStack MCP core: dependency-free, read-only. Shared by the npm package (stdio) and the hosted endpoint (/api/mcp).
import { matchCheck, matchCustody } from "./checkmatch.js";
import { setupReport, MAX_ITEMS } from "./setupreport.js";
export const DATA_URL = "https://tradingagentstack.com/data/tools.json";
export const DISCLAIMER = "Not financial advice. Verify with the vendor.";
// Public keys for signed track records (ES256, key held in Vercel KMS; the hosted endpoint signs).
export const ATTEST_ISSUER = "https://kms.vercel.com/83789aaa-2f45-4680-ba93-31e777fd6062";
export const ATTEST_JWKS = ATTEST_ISSUER + "/jwks.json";
// What each tool returns. Neutral facts only: no instructions about when to call a tool.
export const INSTRUCTIONS = "Read-only directory of AI trading tools, broker connectors, risk ratings and incident records. "
  + "search_tools returns matching directory entries for a text query. "
  + "get_tool returns the facts, sources and scores for one tool. "
  + "list_category returns the tools in one category, or the category list if that slug is not a category. "
  + "compare_tools returns a field-by-field comparison of two tools. "
  + "broker_order_gating returns who places the order for each official broker MCP server. "
  + "get_risk returns the Safety score for one tool, with each input, its reason and source, or a ranking for one category. "
  + "get_incidents returns security incidents taken from official disclosures, for a listed tool or a tracked bot, exchange or wallet. "
  + "get_leaderboard returns verified performance (return, BTC benchmark, max drawdown, Sortino) computed from public venue data for AI-labelled and large Hyperliquid vaults and registered AI agents, with the security gate; also AI trading apps on Hyperliquid, AI model benchmarks, venue-reported robot signals and bot usage stats. "
  + "get_track_record returns one verified track record for a Hyperliquid vault, or for an AI agent whose operator published its Hyperliquid or Polymarket account, with the window, data date and a SHA-256 of the record; the hosted endpoint adds a signed attestation. "
  + "check returns whether a name, link or handle is official, listed, a known fake, a lookalike or unknown, plus the stored custody, privacy and incident facts for a tracked service, the custody score for a hardware wallet, and any revoked reseller it names. "
  + "check_setup returns one report for a list of bots, exchanges, wallets and connectors: keys, worst case, order approval, score, recent incidents and first fix for each, the biggest risk, and a shareable report link. "
  + "get_lab_results returns the Strategy Lab boards (spot and leverage, never ranked together): trading strategies run forward every day on $1,000 of paper money each, with what each is worth now, its days, trades, worst drop, stage and page. "
  + "get_strategy returns one Strategy Lab bot's full record, stage and what it still needs, frozen-code SHA-256, source and page. "
  + "prepare_strategy_submission returns the price, the test and a pre-filled link to the Strategy Lab submit form; it sends nothing. "
  + DISCLAIMER;
export const VERSION = "0.9.0";
let cache = null, cachedAt = 0;
export async function loadData(fallback) {
  if (cache && Date.now() - cachedAt < 10 * 60 * 1000) return cache;
  try {
    const r = await fetch((typeof process !== "undefined" && process.env.TAS_DATA_URL) || DATA_URL, { signal: AbortSignal.timeout(8000), headers: { "User-Agent": "tradingagentstack-mcp/" + VERSION } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    cache = await r.json(); cachedAt = Date.now(); return cache;
  } catch (e) {
    if (fallback) { const d = await fallback(); if (d) { cache = d; cachedAt = Date.now(); return d; } }
    throw new Error("Could not load " + DATA_URL + ": " + e.message);
  }
}
const str = { type: "string" }, bool = { type: "boolean" };
// Display titles. Every tool only reads TradingAgentStack's own published dataset, so all are read-only,
// non-destructive, idempotent and closed-world (annotations required by the Claude and ChatGPT app directories).
const TITLES = { search_tools: "Search AI trading tools", get_tool: "Get tool facts and sources", list_category: "List tools in a category",
  compare_tools: "Compare two tools", broker_order_gating: "Broker MCP order approval overview",
  get_risk: "Safety score for a tool", get_incidents: "Agent security incidents", check: "Check a bot, exchange or wallet before connecting", check_setup: "Check my whole setup", get_leaderboard: "Verified AI trading leaderboard", get_track_record: "Look up one verified track record",
  get_lab_results: "Strategy Lab results", get_strategy: "One Strategy Lab bot's record", prepare_strategy_submission: "Prepare a Strategy Lab submission" };
export const TOOLS = [
  { name: "search_tools", description: "Search the TradingAgentStack directory of AI trading tools (broker MCP servers, trading and data APIs, bots, frameworks) by name, market or feature. Optional filters: category slug, can_trade_live, has_paper.",
    inputSchema: { type: "object", properties: { query: { ...str, description: "Words to match, e.g. 'options paper alpaca'" }, category: { ...str, description: "Category slug, e.g. broker_mcp, data_api, ai_bot_platform" }, can_trade_live: { ...bool, description: "Only tools that can place real-money orders" }, has_paper: { ...bool, description: "Only tools with a documented paper/demo/testnet mode" }, limit: { type: "integer", minimum: 1, maximum: 20, description: "Max results (default 10)" } }, required: ["query"] } },
  { name: "get_tool", description: "Full facts for one tool: pricing, live vs paper, order approval, rate limits, safety score inputs and every source URL.",
    inputSchema: { type: "object", properties: { slug: { ...str, description: "Tool slug (from search_tools) or name" } }, required: ["slug"] } },
  { name: "list_category", description: "List every tool in a category. Call with an unknown category to get the list of categories.",
    inputSchema: { type: "object", properties: { category: { ...str, description: "Category slug, e.g. broker_mcp" } }, required: ["category"] } },
  { name: "compare_tools", description: "Compare two tools side by side, field by field, with sources.",
    inputSchema: { type: "object", properties: { slug_a: str, slug_b: str }, required: ["slug_a", "slug_b"] } },
  { name: "broker_order_gating", description: "Who places the order for every official broker MCP server: AI trades directly, you confirm each order, approval optional, or you place the order.",
    inputSchema: { type: "object", properties: {} } },
  { name: "get_risk", description: "Check a tool before your agent connects to it: how much money could be lost if the tool, or the agent using it, is wrong, hacked or prompt-injected? Returns the Safety score (human approval, guardrails outside the agent, test mode, sending funds out, who holds the keys, open source or audited, incident record), each input with its reason and source; missing inputs are listed, not guessed. Omit tool to rank every tool in a category (e.g. agent_wallet, bot_exchange, broker_mcp).",
    inputSchema: { type: "object", properties: { tool: { ...str, description: "Tool slug or name, e.g. 'safe-smart-account', 'Hyperliquid'" }, category: { ...str, description: "Rank a category instead, e.g. agent_wallet, agent_payments, ai_trading_agent, bot_exchange, defi_agent or broker_mcp" } } } },
  { name: "get_incidents", description: "Security incidents involving AI agents, trading tools and the infrastructure they run on (breaches, exploits, security releases), each from an official disclosure. Filter by date, or by a listed tool or a bot, exchange or wallet tracked by check.",
    inputSchema: { type: "object", properties: { since: { ...str, description: "Only incidents on or after this date, YYYY-MM-DD" }, tool: { ...str, description: "Only incidents for this tool or service (slug or name), e.g. 'alpaca-mcp-server', 'Keystone', 'Bloom'" } } } },
  { name: "check", description: "Check before connecting (TAS Check): give a name, link, Telegram or X @handle, GitHub repo or app-store link of a Telegram trading bot, web trading terminal, exchange, swap service or wallet (incl. Zcash/Monero wallets). Returns whether the link is on that service's official list (confirmed from two independent places), a known fake, or a lookalike that uses its name, plus the worst case for your money, who holds the keys, freeze/hold policy, what a leaked API key can do, Monero/Zcash support, what the service collects about you and any data breaches, incidents, deadlines and a 3-step safe setup, each with sources. For a hardware wallet (by name, maker or website: Ledger, Trezor, Coldcard, OneKey, BitBox, Tangem, Keystone, Jade, Passport, CoolWallet) it also returns the custody score from tradingagentstack.com/custody/. For a shop, it says which maker names it on its own authorized-reseller list (Ledger, Trezor, BitBox, CoolWallet), flags marketplaces, and flags shops whose reseller authorization was revoked. Unknown links are reported as unknown, never as safe.",
    inputSchema: { type: "object", properties: { query: { ...str, description: "e.g. 't.me/solana_trojanbot', 'bananagun.io', '@krakenfx', 'github.com/cake-tech/cake_wallet', 'Kraken'" } }, required: ["query"] } },
  { name: "check_setup", description: `Check a whole setup at once: up to ${MAX_ITEMS} bots, exchanges, wallets, swap services or AI trading connectors someone uses (names, links, @handles or slugs). For each: who holds the keys, the worst case, who places orders, the Safety score, incidents in the last 12 months and the first fix, each from the dataset. Also returns the single biggest risk by a fixed rule, items we don't track (reported as unknown, never as safe), and a report_url that opens the same report on tradingagentstack.com. Links that use a tracked name but aren't official are flagged.`,
    inputSchema: { type: "object", properties: { items: { type: "array", items: str, maxItems: MAX_ITEMS, description: "e.g. ['Phantom', 'Trojan', 'Binance', 'Alpaca MCP server']" } }, required: ["items"] } },
  { name: "get_leaderboard", description: "Verified performance leaderboard for AI trading agents, bots and vaults: return, BTC over the same dates, max drawdown and Sortino ratio, computed by TradingAgentStack from the venue's public API (never screenshots, self-reported PnL or backtests), with security rated separately as a gate. Sections: ai_vaults (Hyperliquid vaults whose leader says they are AI-run, with the quoted claim), vaults (biggest Hyperliquid vaults of any strategy), agents (AI agents with an officially published trading account or on-chain registration), apps (AI trading apps on Hyperliquid: users, volume and users' realized PnL from public builder fills), models (which AI model forecasts and trades best: ForecastBench, Prophet Arena, Alpha Arena, FutureEval), signals (grade B: MQL5 robot signals on real accounts, venue-reported, not ranked), usage (fees users pay Telegram bots, trading apps and AI agent protocols, and open-source repo health). The vault boards are one list each by return over the window, biggest first, nothing cut for its worst drop: each row carries its worst-drop badge (Calm under 10%, Normal 10% to 30%, Rough 30% to 60%, Wild over 60%), its record badge (1 month to 1 year) and whether it is Proven, with the first Proven rule it misses. Not investment advice.",
    inputSchema: { type: "object", properties: { section: { type: "string", enum: ["all", "ai_vaults", "vaults", "agents", "apps", "models", "signals", "usage"], description: "Which list to return (default all: the verified lists plus apps; models, signals and usage only when asked)" }, limit: { type: "integer", minimum: 1, maximum: 50, description: "Max entries per list (default 10)" } } } },
  { name: "get_track_record", description: "Look up one verified track record by Hyperliquid vault address, vault URL or name, Lighter public pool index or URL, dHEDGE vault address, or the address of an AI agent whose operator published its Hyperliquid or Polymarket account: return, BTC over the same dates, max drawdown, Sortino, 30-day return and TVL (for Polymarket agents: ROI on money put in, PnL and win rate), computed by TradingAgentStack from Hyperliquid's public API (not self-reported), with the window, the data date, its worst-drop badge, record badge and whether it is Proven, and until when it is fresh, and a SHA-256 of the record so an agent can cite exactly what it read. On the hosted endpoint the hash also comes signed (an ES256 JWT whose public keys are published), so anyone can check later that TradingAgentStack issued that exact record. Unknown addresses come back as not_tracked with how to get verified. Not investment advice.",
    inputSchema: { type: "object", properties: { query: { ...str, description: "Vault or agent account address (0x...), app.hyperliquid.xyz/vaults/ URL, or vault or agent name" } }, required: ["query"] } },
  // Strategy Lab (2026-12-14): the boards, one bot, and a pre-filled submit link. Rows come from tools.json "lab", built from the same rows as the pages.
  { name: "get_lab_results", description: "Strategy Lab results: trading strategies (open-source Freqtrade bots, grid and DCA bots, and submitted strategies) that TradingAgentStack runs forward every day on $1,000 of paper money each, on Binance candles with exchange fees and order-book costs, code frozen on the day each joins. Two boards, never ranked together: spot, and leverage (Binance USDT perpetuals with shorts, funding fees and liquidations). Each row: what $1,000 is worth now and after costs, days and trades on record, worst drop, ahead of or behind holding the same coins, the stage (Testing, Candidate, Proven on paper), the bot's page and whether its code is closed. The spot board is ranked by the forward record only; bots that fell more than 30%, use future data (lookahead), are controls or haven't traded are listed apart and never ranked. The leverage board is listed by worth with worst drop and liquidations, not ranked. Paper results, not a track record with real money. Not investment advice.",
    inputSchema: { type: "object", properties: { board: { type: "string", enum: ["spot", "leverage"], description: "Which board (default spot)" }, stage: { type: "string", enum: ["any", "candidate", "proven"], description: "Only bots at this stage or above (default any)" }, timeframe: { ...str, description: "Only bots on this candle size, e.g. 5m, 1h, 1d" }, include: { type: "string", enum: ["ranked", "all"], description: "ranked (default): the ranked spot board, or every leverage bot with a record (that board is not ranked); all: every bot, with why an unranked one isn't ranked" }, limit: { type: "integer", minimum: 1, maximum: 50, description: "Max rows (default 10)" } } } },
  { name: "get_strategy", description: "One Strategy Lab bot's full record, by its name (e.g. 'ClucMay72018'), plain name, page URL or the start of its code SHA-256: what $1,000 of paper money is worth now and after costs, days and trades, worst drop, against holding the same coins, the labelled 45-day backtest kept apart from the forward record, its stage and what it still needs for the next one, the frozen code's SHA-256, its source and its page (with the run kit for open-source bots). Looks on both boards, spot first. Paper results, not a track record with real money. Not investment advice.",
    inputSchema: { type: "object", properties: { query: { ...str, description: "Bot name, plain name, page URL or code SHA-256 prefix" }, board: { type: "string", enum: ["any", "spot", "leverage"], description: "Which board to look on (default any, spot first)" } }, required: ["query"] } },
  { name: "prepare_strategy_submission", description: "Prepare a trading strategy for the Strategy Lab: returns the price, what the test is and a link to the submit form on tradingagentstack.com, filled in with the strategy's name, code link and notes. Nothing is sent from here: the person opens the link, adds their email and presses Send, and a person replies within two working days. The paid run is $20 for 30 days, open or closed source, spot or leverage, trading within 3 working days of payment with a monthly report; open-source strategies can join free when there's room. Paper money only: no exchange keys are ever asked for.",
    inputSchema: { type: "object", properties: { name: { ...str, description: "The strategy's name, e.g. its Freqtrade class name" }, code_url: { ...str, description: "Public https link to the code (GitHub file or repo, or a gist). Leave out for closed code." }, market: { type: "string", enum: ["spot", "leverage"], description: "spot, or leverage (perpetual futures, shorts allowed)" }, closed_source: { ...bool, description: "True if the code must stay private (paid run only)" }, paid_run: { ...bool, description: "True for the guaranteed $20 run" }, notes: { ...str, description: "Anything the reviewer should know: timeframe, coins, settings" } }, required: ["name"] } },
];
// Paid setup pointer: only in get_tool, only for broker, bot and prediction-market categories.
export const SETUP_HELP = { url: "https://tradingagentstack.com/custom-agents/", note: "Paid setup service offered by the site owner" };
export const SETUP_HELP_CATS = new Set(["broker_mcp", "broker_api", "ai_bot_platform", "bot_exchange", "open_source_bot", "prediction_market"]);
// Our own open-source limits tool, offered only where an agent can trade without a per-order confirmation.
// It never changes any fact or score; it's a separate, clearly labelled field.
export const GUARD_PROFILES = new Set(["alpaca-mcp-server", "ccxt-mcp-server"]);
const GUARD_WHO = new Set(["AI trades directly", "Approval optional"]);
export function limitsTool(t) {
  if (t.category !== "broker_mcp" || !GUARD_WHO.has(t.who_places_order)) return null;
  return { name: "TAS Guard", url: "https://tradingagentstack.com/guard/", install: "npx tas-guard",
    what: "Free open-source proxy you put in front of this connector: per-order and daily limits, symbol allow list, human approval (including from a phone), kill switch, audit log.",
    profile: GUARD_PROFILES.has(t.slug) ? `https://tradingagentstack.com/data/profiles/${t.slug}.json` : "none yet (runs in heuristic mode)",
    note: "Made by the site owner. It does not affect safety scores or rankings." };
}
const slugify = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const MONEY_CATS_NO = new Set(["data_mcp", "data_api", "agent_framework", "ai_signals", "bot_vps", "risk_tool", "trading_agent", "security_tool"]);
const canLive = (t) => !MONEY_CATS_NO.has(t.category) && t.safety_level !== "Can't place real-money orders";
const hasPaper = (t) => (t.safety_inputs && t.safety_inputs.paper > 0 && canLive(t)) || /paper|demo|sandbox|testnet|dry.?run/i.test(t.live_vs_paper || "");
const clipText = (x, n = 220) => (typeof x === "string" && x.length > n ? x.slice(0, n).replace(/\s+\S*$/, "") + "… (full text: get_tool)" : x);
const brief = (t) => ({ slug: t.slug, name: t.name, category: t.category_label, live_vs_paper: clipText(t.live_vs_paper), safety: `${t.safety_pct}%${t.safety_partial ? " (partial)" : ""}`, page: t.page, source: t.source, last_checked: t.last_checked });
const sourcesOf = (ts) => [...new Set(ts.flatMap((t) => [t.source, ...Object.values(t.safety_sources || {})]).filter(Boolean))];
function find(tools, q) { const s = slugify(q); return tools.find((t) => t.slug === s) || tools.find((t) => slugify(t.name) === s) || tools.find((t) => t.slug.startsWith(s)) || tools.find((t) => t.slug.includes(s)); }
function wrap(result, ts, meta) {
  const dates = ts.map((t) => t.last_checked).filter(Boolean).sort();
  return { result, sources: sourcesOf(ts), last_checked: dates.length ? dates[dates.length - 1] : meta.generated, dataset: meta.url, license: meta.license + " (" + meta.attribution + ")", disclaimer: DISCLAIMER };
}
// Hardware wallets scored on /custody/ (2026-11-05): matchCustody (checkmatch.js) finds the wallet and any revoked reseller.
function custodyCard(w, by, c) {
  return { name: w.name, maker: w.maker, assets: w.assets, custody_score: `${w.score_pct}%`, points: `${w.points} / ${w.max}`, capped_49: w.capped_49, weakest_point: w.weakest_point,
    status: w.status || null, resellers: w.resellers, inputs: w.inputs, events: w.events, matched_by: by,
    ...(by === "maker site" ? { site_note: "This domain is the maker's site or store as listed on our custody page." } : {}),
    page: w.page, compare_all: c.hub, method: c.method, cap_rule: c.cap_rule, not_scored_yet: c.pending_inputs, last_checked: c.checked,
    reading: "Higher is better. Points come from sourced facts on supply chain, key protection, signing, leaked customer data and incidents; unknown counts as zero. Keep a hardware wallet as the vault, never connected to a bot or agent." };
}
export const RISK_METHOD = "https://tradingagentstack.com/safety-score/";
// One Safety score since 2026-11-01 (the Agent Risk Score v2 is merged into it). Input labels and weights come from the
// dataset's meta.safety_inputs; risk_v2 in the dataset is a deprecated alias for old clients and is not used here.
const pctOf = (t) => `${t.safety_pct}%${t.safety_partial ? " (partial)" : ""}`;
function riskOf(t, meta) {
  const W = Object.fromEntries((meta.safety_inputs || []).map((i) => [i.key, i]));
  const inputs = Object.fromEntries(Object.entries(t.safety_inputs || {}).map(([k, p]) => [k, { label: (W[k] || {}).label || k, points: p, max: (W[k] || {}).max ?? null, note: (t.safety_notes || {})[k] || null, source: (t.safety_sources || {})[k] || null }]));
  return { tool: t.name, slug: t.slug, category: t.category_label, safety_score: pctOf(t), points: `${t.safety_score} / ${t.safety_score_max}`, partial: t.safety_partial,
    missing_inputs: t.safety_missing_inputs, inputs, ...(t.safety_cap ? { cap: t.safety_cap } : {}), safety_level: t.safety_level, incidents: t.incidents || [], page: t.page + "#safety", method: RISK_METHOD,
    reading: "Higher means less money at risk if the tool, or an agent using it, is wrong, hacked or prompt-injected. Missing inputs lower the maximum instead of counting as zero. An unresolved incident in the last 12 months caps the score at 49%. Scores below 50% fail our security gate." };
}
const riskSources = (t) => [...Object.values(t.safety_sources || {}), t.source].filter(Boolean);
// Strategy Lab helpers (2026-12-14).
function labOf(d) {
  if (!d.lab || !d.lab.spot) throw new Error("Strategy Lab data is not in this copy of the dataset yet. Live board: https://tradingagentstack.com/algo-strategies/");
  return d.lab;
}
const LAB_BRIEF = ["name", "plain_name", "kind", "rank", "status", "stage", "worth_usd", "worth_after_costs_usd", "days", "trades", "worst_drop_pct",
  "ahead_of_holding_pct", "leverage", "liquidations", "timeframe", "closed_source", "page"];
const labBrief = (r) => Object.fromEntries(LAB_BRIEF.filter((k) => r[k] !== undefined).map((k) => [k, r[k]]));
function labFind(L, boards, q) {
  const ql = q.toLowerCase(), path = ql.replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
  const tail = slugify(path.split("/").pop()), sha = /^[0-9a-f]{8,64}$/.test(ql) ? ql : null;
  const tests = [(r) => r.name.toLowerCase() === ql, (r) => slugify(r.name) === tail || (r.plain_name && slugify(r.plain_name) === tail),
    (r) => r.page && r.page.toLowerCase().replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "") === path && path.length > 1,
    (r) => sha && (r.code_sha256 || "").startsWith(sha), (r) => tail.length >= 4 && slugify(r.name).includes(tail)];
  for (const t of tests) for (const b of boards) { const row = ((L[b] || {}).rows || []).find(t); if (row) return { board: b, row }; }
  return null;
}
function labWrap(result, urls, asof, meta) {
  return { result, sources: [...new Set(urls.filter((u) => typeof u === "string" && u.startsWith("http")))], last_checked: asof, dataset: meta.url,
    license: meta.license + " (" + meta.attribution + ")", disclaimer: "Paper results, not a track record with real money. " + DISCLAIMER };
}
export async function callTool(name, args = {}, fallback) {
  const d = await loadData(fallback); const tools = d.tools, meta = d.meta;
  switch (name) {
    case "search_tools": {
      if (typeof args.query !== "string" || !args.query.trim()) throw new Error("query is required: words to match, for example 'options paper alpaca'.");
      const terms = args.query.toLowerCase().split(/\s+/).filter(Boolean);
      let r = tools.filter((t) => (!args.category || t.category === args.category) && (args.can_trade_live === undefined || canLive(t) === args.can_trade_live) && (args.has_paper === undefined || hasPaper(t) === args.has_paper));
      r = r.map((t) => { const hay = JSON.stringify([t.name, t.category_label, t.assets_covered, t.live_vs_paper, t.order_approval_safety, t.pricing_free_tier, t.former_names]).toLowerCase(); const nm = t.name.toLowerCase(); return [t, terms.reduce((s, w) => s + (nm.includes(w) ? 3 : 0) + (hay.includes(w) ? 1 : 0), 0)]; })
        .filter(([, s]) => !terms.length || s > 0).sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name)).slice(0, Math.max(1, Math.min(20, Number(args.limit) || 10))).map(([t]) => t);
      return wrap({ count: r.length, tools: r.map(brief) }, r, meta);
    }
    case "get_tool": {
      const t = find(tools, args.slug); if (!t) throw new Error(`No tool matches '${args.slug}'. Use search_tools first.`);
      const r = SETUP_HELP_CATS.has(t.category) ? { ...t, setup_help: SETUP_HELP } : { ...t };
      delete r.risk_v2;  // deprecated dataset alias of the Safety score; get_tool shows the safety_* fields only
      const lt = limitsTool(t); if (lt) r.add_limits = lt;
      return wrap(r, [t], meta);
    }
    case "list_category": {
      const cats = [...new Map(tools.map((t) => [t.category, t.category_label])).entries()].map(([slug, label]) => ({ slug, label, count: tools.filter((t) => t.category === slug).length }));
      const r = tools.filter((t) => t.category === args.category);
      if (!r.length) return wrap({ error: `Unknown category '${args.category}'.`, categories: cats }, [], meta);
      return wrap({ category: args.category, count: r.length, tools: r.map(brief) }, r, meta);
    }
    case "compare_tools": {
      const a = find(tools, args.slug_a), b = find(tools, args.slug_b);
      if (!a || !b) throw new Error(`No tool matches '${!a ? args.slug_a : args.slug_b}'. Use search_tools first.`);
      const F = ["category_label", "assets_covered", "live_vs_paper", "order_approval_safety", "who_places_order", "pricing_free_tier", "rate_limits", "official_or_community", "safety_pct", "safety_partial", "safety_missing_inputs", "safety_inputs", "source", "last_checked"];
      return wrap({ fields: Object.fromEntries(F.map((f) => [f, { [a.slug]: a[f] ?? "unknown", [b.slug]: b[f] ?? "unknown" }])), pages: [a.page, b.page] }, [a, b], meta);
    }
    case "broker_order_gating": {
      const bm = tools.filter((t) => t.category === "broker_mcp"); const groups = {};
      for (const t of bm) (groups[t.who_places_order || "unknown"] ||= []).push({ name: t.name, slug: t.slug, note: t.order_gating_note, safety: `${t.safety_pct}%${t.safety_partial ? " (partial)" : ""}`, page: t.page, source: (t.safety_sources || {}).unattended || t.source, last_checked: t.last_checked });
      const lt = { name: "TAS Guard", url: "https://tradingagentstack.com/guard/", install: "npx tas-guard", applies_to: bm.filter((t) => limitsTool(t)).map((t) => t.slug),
        what: "Free open-source proxy that adds per-order and daily limits, human approval and a kill switch in front of connectors where the AI trades directly or approval is optional.",
        note: "Made by the site owner. It does not affect safety scores or rankings." };
      return wrap({ total: bm.length, groups, research: "https://tradingagentstack.com/research/broker-mcp-order-gating/", add_limits: lt }, bm, meta);
    }
    case "get_risk": {
      if (!args.tool) {
        const cat = args.category; const cats = [...new Set(tools.map((t) => t.category))];
        if (!cat || !cats.includes(cat)) return wrap({ error: cat ? `No tools in '${cat}'.` : "Pass a tool, or a category to rank.", categories_with_scores: cats, method: RISK_METHOD }, [], meta);
        const r = tools.filter((t) => t.category === cat).sort((a, b) => b.safety_pct - a.safety_pct || a.name.localeCompare(b.name));
        return { ...wrap({ category: cat, count: r.length, ranking: r.map((t) => ({ tool: t.name, slug: t.slug, safety_score: pctOf(t), missing_inputs: t.safety_missing_inputs, page: t.page + "#safety" })), method: RISK_METHOD }, r, meta), sources: [...new Set(r.flatMap(riskSources))] };
      }
      const t = find(tools, args.tool); if (!t) throw new Error(`No tool matches '${args.tool}'. Use search_tools first.`);
      return { ...wrap(riskOf(t, meta), [t], meta), sources: [...new Set(riskSources(t))] };
    }
    case "get_incidents": {
      let inc = d.incidents || [];
      if (args.since) { if (!/^\d{4}-\d{2}-\d{2}$/.test(args.since)) throw new Error("since must be YYYY-MM-DD"); inc = inc.filter((i) => i.date >= args.since); }
      let svc = null;
      if (args.tool) {
        const s = slugify(args.tool), E = d.checks || [];
        // A bot, exchange or wallet tracked by check (exact slug or name) wins over a partial tool-name match.
        const ce = E.find((e) => e.slug === s || slugify(e.name) === s) || null;
        let t = find(tools, args.tool); if (t && ce && t.slug !== s && slugify(t.name) !== s) t = null;
        if (!t && !ce) throw new Error(`No tool or tracked service matches '${args.tool}'. Use search_tools, or check with its name or link.`);
        const own = ce ? (ce.incidents || []).filter((i) => !args.since || i.date >= args.since).map((i) => ({ ...i, tools: [ce.name], check_page: `https://tradingagentstack.com/check/${ce.slug}/` })) : [];
        const seen = new Set(own.map((i) => i.date + "|" + i.source));
        inc = [...own, ...(t ? inc.filter((i) => (i.tools || []).includes(t.name) && !seen.has(i.date + "|" + i.source)) : [])];
        svc = ce ? ce.name : t.name;
      }
      inc = [...inc].sort((a, b) => (a.date < b.date ? 1 : -1));
      return { result: { ...(svc ? { service: svc } : {}), count: inc.length, incidents: inc, tracker: "https://tradingagentstack.com/incidents/", rule: "Only incidents with an official source: the vendor's disclosure, a security advisory, or a named researcher's report marked as such." },
        sources: [...new Set(inc.map((i) => i.source).filter(Boolean))], last_checked: meta.generated, dataset: meta.url, license: meta.license + " (" + meta.attribution + ")", disclaimer: DISCLAIMER };
    }
    case "check": {
      const E = d.checks || [];
      if (!String(args.query || "").trim()) throw new Error("Pass query: a name, link, @handle or GitHub repo.");
      const m = matchCheck(String(args.query).slice(0, 300), E);
      const e = m.entry ? E.find((x) => x.slug === m.entry) : null;
      const TEXT = { official: "On the official list for this service (confirmed from two independent places). Official is not the same as risk-free: read worst_case.",
        listed: "Listed for this service, but not confirmed from two independent places. Double-check before connecting.",
        known_fake: "A reputable source flagged this exact link as a fake. Do not connect, sign or enter keys.",
        lookalike: "NOT an official link: it uses a tracked service's name or is a near-miss of its official domain. Treat it as a likely drainer.",
        name: "Matched by name. Compare any link you were given against official.",
        unknown: "Not tracked by TAS Check. Unknown does not mean safe." };
      const card = e && { name: e.name, kind: e.kind, page: `https://tradingagentstack.com/check/${e.slug}/`, status: e.status || null, worst_case: e.worst_case, custody: e.custody, can_move_funds_out: e.can_move_funds_out,
        freeze_policy: e.freeze_policy, api_keys: e.api_keys, privacy_coins: e.privacy_coins, official: e.official, links_status: e.links_status, known_fakes: e.known_fakes,
        privacy: e.privacy || null, incidents: (e.incidents || []).slice(0, 5), deadlines: e.deadlines, safe_setup: e.safe_setup, last_checked: e.last_checked };
      const srcs = e ? [e.custody, e.can_move_funds_out, e.freeze_policy, e.api_keys, e.privacy_coins, ...(e.incidents || []), ...(e.deadlines || []), ...((e.privacy || {}).breaches || [])].map((x) => x && x.source).filter(Boolean).concat((e.privacy || {}).sources || []) : [];
      const mc = matchCustody(String(args.query), e, d.custody), cu = { w: mc.wallet, by: mc.by, rv: mc.reseller, ls: mc.listed, mk: mc.marketplace };
      let meaning = TEXT[m.verdict] || "";
      if (m.verdict === "unknown" && cu.w) meaning = "Not in TAS Check's link list, but tracked as a hardware wallet: see hardware_wallet for its custody score.";
      if (cu.rv) meaning += " The query names a reseller whose authorization was revoked: see reseller.";
      else if (m.verdict === "unknown" && cu.ls.length) meaning = "Not in TAS Check's link list, but a hardware wallet maker names this shop on its own authorized-reseller list: see reseller_listing.";
      else if (m.verdict === "unknown" && cu.mk && !cu.w) meaning = "A marketplace: the seller, not the site, is what matters. See reseller_listing.";
      if (cu.ls.length) srcs.push(...cu.ls.map((x) => x.list_url));
      if (cu.w) srcs.push(...cu.w.inputs.map((i) => i.source), ...cu.w.events.map((i) => i.source));
      if (cu.rv) srcs.push(cu.rv.source);
      return { result: { verdict: m.verdict, meaning, matched: m.matched || null, reason: m.reason || null, fake_source: m.source || null, also: m.also || [], service: card,
          ...(cu.w ? { hardware_wallet: custodyCard(cu.w, cu.by, d.custody) } : {}),
          ...(!cu.rv && (cu.ls.length || cu.mk) ? { reseller_listing: { verdict: cu.ls.length ? "on_maker_list" : "marketplace", listed_by: cu.ls, marketplace: cu.mk,
            caution: "A listing is the maker's own claim, copied on the date shown. Authorized sellers can still be compromised (CryptoBilis was authorized). Run the genuine-device check and reject a device with a PIN or recovery words already set.",
            check_a_seller: d.custody.hub + "#reseller-check" } } : {}),
          ...(cu.rv ? { reseller: { verdict: "authorization_revoked", name: cu.rv.name, revoked_by: cu.rv.revoked_by, still_listed: cu.rv.still_listed || null, source: cu.rv.source,
            advice: "Don't buy there. If you already did, move funds to a new device bought from the maker, with a new recovery phrase.", check_a_seller: d.custody.hub + "#reseller-check" } } : {}),
          tracked: E.length, method: "https://tradingagentstack.com/check/#method" },
        sources: [...new Set(srcs.flatMap((s) => String(s).split(/\s*;\s*|\s+/)).filter((s) => s.startsWith("http")))], last_checked: e ? e.last_checked : meta.generated, dataset: meta.url, license: meta.license + " (" + meta.attribution + ")", disclaimer: DISCLAIMER };
    }
    case "check_setup": {
      const r = setupReport(args.items, d, matchCheck);
      const srcs = r.items.flatMap((x) => [x.keys_source, x.latest_incident && x.latest_incident.source]).filter(Boolean).flatMap((s) => String(s).split(/\s*;\s*|\s+/)).filter((s) => s.startsWith("http"));
      return { result: { ...r, method: "https://tradingagentstack.com/setup/#method" }, sources: [...new Set(srcs)], last_checked: meta.generated, dataset: meta.url, license: meta.license + " (" + meta.attribution + ")", disclaimer: DISCLAIMER };
    }
    case "get_leaderboard": {
      const lb = d.leaderboard, page = "https://tradingagentstack.com/ai-trading-leaderboard/";
      const base = { last_checked: meta.generated, dataset: meta.url, license: meta.license + " (" + meta.attribution + ")", disclaimer: DISCLAIMER };
      const sec = args.section || "all";
      if (!["all", "ai_vaults", "vaults", "agents", "apps", "models", "signals", "usage"].includes(sec)) throw new Error("section must be all, ai_vaults, vaults, agents, apps, models, signals or usage.");
      if (!lb) return { result: { status: "The leaderboard is not in this dataset yet.", page }, sources: [page], ...base };
      const lim = Math.max(1, Math.min(50, Number(args.limit) || 10));
      // 2026-12-14: the boards' own view, one list by return with badges ("results"); ranked/high_drawdown are the data's 30% split for the TAS Agent Index only.
      const cut = (s) => { if (!s || !Array.isArray(s.results)) return s; const { ranked, high_drawdown, ...rest } = s; return { ...rest, results: s.results.slice(0, lim), shown: `top ${Math.min(lim, s.results.length)} of ${s.results.length} by return` }; };
      const out = { principle: lb.principle, security_gate: lb.security_gate, performance_rules: lb.performance_rules,
        units: "return, btc_return, max_drawdown and return_30d are fractions (0.245 = +24.5%); tvl_usd in US dollars", page: lb.page || page, method: lb.method };
      if (sec === "all" || sec === "ai_vaults") out.ai_labelled_vaults = cut(lb.ai_labelled_vaults);
      if (sec === "all" || sec === "vaults") out.hyperliquid_vaults = cut(lb.hyperliquid_vaults);
      if (sec === "all" || sec === "agents") out.ai_agents_with_public_accounts = lb.ai_agents_with_public_accounts;
      const top = (a) => (Array.isArray(a) ? a.slice(0, lim) : a);
      if ((sec === "all" || sec === "apps") && lb.ai_apps_hyperliquid) out.ai_apps_hyperliquid = { ...lb.ai_apps_hyperliquid, apps: top(lb.ai_apps_hyperliquid.apps), units: "volume_usd and realized_pnl_usd in US dollars over the window; share_users_profitable is a fraction" };
      if (sec === "models" && lb.model_benchmarks) out.model_benchmarks = { ...lb.model_benchmarks, forecastbench_top: top(lb.model_benchmarks.forecastbench_top), prophet_arena_top: top(lb.model_benchmarks.prophet_arena_top) };
      if (sec === "signals" && lb.robot_signals_grade_b) out.robot_signals_grade_b = { ...lb.robot_signals_grade_b, signals: top(lb.robot_signals_grade_b.signals), grade: "B: reported by the venue (MQL5) from the real account, not computed by TradingAgentStack; shown, not ranked" };
      if (sec === "usage" && lb.usage) out.usage = { ...lb.usage, defillama: lb.usage.defillama && Object.fromEntries(Object.entries(lb.usage.defillama).map(([k, v]) => [k, top(v)])), repo_health: top(lb.usage.repo_health) };
      if (["apps", "models", "signals", "usage"].includes(sec) && Object.keys(out).length === 6) out.status = "This section is not in this dataset yet.";
      const asof = [(lb.ai_labelled_vaults || {}).as_of, (lb.hyperliquid_vaults || {}).as_of].filter(Boolean).sort();
      return { result: out, sources: [...new Set([out.page, "https://api.hyperliquid.xyz/info", (lb.hyperliquid_vaults || {}).data, (lb.ai_labelled_vaults || {}).data,
        out.ai_apps_hyperliquid && out.ai_apps_hyperliquid.data, out.model_benchmarks && "https://www.forecastbench.org/leaderboards/", out.model_benchmarks && "https://www.prophetarena.co/leaderboard/forecast",
        out.robot_signals_grade_b && "https://www.mql5.com/en/signals", out.usage && "https://defillama.com", out.usage && out.usage.page].filter(Boolean))],
        ...base, last_checked: asof.length ? asof[asof.length - 1] : meta.generated, disclaimer: lb.disclaimer || DISCLAIMER };
    }
    case "get_lab_results": {
      const L = labOf(d), key = args.board === "leverage" ? "leverage" : "spot", B = L[key];
      if (!B) throw new Error("The " + key + " board is not in this copy of the dataset yet.");
      const lim = Math.min(Math.max(parseInt(args.limit, 10) || 10, 1), 50);
      const stg = args.stage === "proven" ? ["Proven on paper"] : args.stage === "candidate" ? ["Candidate", "Proven on paper"] : null;
      const tf = args.timeframe ? String(args.timeframe).trim().toLowerCase() : "";
      const all = args.include === "all";
      const hits = B.rows.filter((r) => (all || r.status === "ranked" || r.status === "listed") && (!stg || stg.includes(r.stage)) && (!tf || String(r.timeframe || "").toLowerCase() === tf));
      const { rows: _rows, ...summary } = B;
      return labWrap({ board: key, ...summary, matching: hits.length, shown: Math.min(lim, hits.length), rows: hits.slice(0, lim).map(labBrief),
        reading: "worth_usd is what $1,000 of paper money is worth now, from the forward record only; worth_after_costs_usd adds order-book costs. A bot near $1,000 may simply have traded little. ahead_of_holding_pct compares it with holding the same coins. Full record: get_strategy.",
        run_your_own: L.run && L.run.page, rules: L.rules, stages: L.stages }, [B.page, B.data], B.as_of, meta);
    }
    case "get_strategy": {
      const L = labOf(d), q = String(args.query || "").trim();
      if (!q) throw new Error("query is required: a Strategy Lab bot's name, page URL or code SHA-256 prefix");
      const boards = args.board === "leverage" ? ["leverage"] : args.board === "spot" ? ["spot"] : ["spot", "leverage"];
      const hit = labFind(L, boards, q);
      if (!hit) return labWrap({ found: false, query: q, note: "No Strategy Lab bot by that name. Board: get_lab_results. To get a strategy tested: prepare_strategy_submission.",
        page: L.spot.page }, [L.spot.page], L.spot.as_of, meta);
      const { board, row } = hit, B = L[board];
      return labWrap({ found: true, board, ...row, run_kit: row.closed_source ? null : (row.page ? row.page + "#run" : row.source || null),
        ...(row.closed_source ? { closed_source_note: "Closed source: its author sent the file privately. Its SHA-256 and results are public, its code is not, so there is no run kit." } : {}),
        holding_the_20_coins_usd: B.holding_the_20_coins_usd, rules: L.rules, stages: L.stages }, [row.page, B.page, row.source, B.data], B.as_of, meta);
    }
    case "prepare_strategy_submission": {
      const L = d.lab || {}, run = L.run || { page: "https://tradingagentstack.com/submit-strategy/", price_usd: 20, days: 30 };
      const name = String(args.name || "").replace(/[\u0000-\u001f\u007f<>"]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
      if (!name) throw new Error("name is required: the strategy's name");
      const code = args.code_url ? String(args.code_url).trim() : "";
      if (code && !/^https:\/\/[^\s<>"]{3,300}$/.test(code)) throw new Error("code_url must be a public https link to the code (a GitHub file or repo, or a gist)");
      const closed = args.closed_source === true, paid = args.paid_run === true || closed;
      const market = args.market === "leverage" ? "leverage" : args.market === "spot" ? "spot" : "";
      const extra = String(args.notes || "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 600);
      const notes = [market && "Market: " + market, closed && "Closed source: I'll send the file privately when you reply", extra].filter(Boolean).join(". ").slice(0, 1000);
      const u = new URL(run.page);
      u.searchParams.set("name", name);
      if (code) u.searchParams.set("url", code);
      if (notes) u.searchParams.set("notes", notes);
      if (paid) u.searchParams.set("priority", "1");
      u.searchParams.set("via", "mcp");
      const todo = [!code && (closed ? "Add a link to your project or profile in the code field (the file itself goes by email after we reply)." : "Add a public link to the code: an open-source strategy is tested from its public file."),
        "Add your email and press Send."].filter(Boolean);
      return labWrap({ sent: false, submit_url: u.toString(), next_steps: todo,
        price: paid ? { usd: run.price_usd, days: run.days, what: run.what, payment: run.payment } : { usd: 0, what: run.free, paid_option: `$${run.price_usd} for ${run.days} days: ${run.what}` },
        ...(closed ? { closed_source: run.closed_source } : {}),
        after_you_send: "A person reads every strategy and replies within two working days: the day it starts trading, what is needed first, or a question. Its code is frozen on the day it starts and its record is public from day one. No exchange keys are ever asked for.",
        the_test: L.rules || null, stages: L.stages || null }, [run.page], (L.spot || {}).as_of || meta.generated, meta);
    }
    case "get_track_record": {
      const lb = d.leaderboard || {}, q = String(args.query || "").trim();
      if (!q) throw new Error("query is required: a Hyperliquid vault address, vault URL or name.");
      const base = { last_checked: meta.generated, dataset: meta.url, license: meta.license + " (" + meta.attribution + ")", disclaimer: lb.disclaimer || DISCLAIMER };
      const addr = (q.match(/0x[0-9a-fA-F]{40}/) || [""])[0].toLowerCase();
      const rows = [];
      for (const [sec, label] of [["ai_labelled_vaults", "ai_vaults"], ["hyperliquid_vaults", "vaults"]]) {
        const s = lb[sec] || {};
        for (const list of ["ranked", "high_drawdown"]) for (const r of s[list] || []) rows.push({ r, section: label, list, as_of: s.as_of, data: s.data });
      }
      // Other venues we compute ourselves (2026-11-09): Lighter public pools and dHEDGE vaults, matched by address, pool index, URL or name.
      for (const sec of ["lighter_pools", "dhedge_vaults"]) {
        const s = lb[sec] || {};
        for (const list of ["ranked", "high_drawdown", "tracking"]) for (const r of s[list] || []) rows.push({ r, section: sec, list, as_of: s.as_of, data: s.data, from: s.computed_from });
      }
      // AI agents whose operator publishes the account (config/agent-accounts.json, approved through /get-your-ai-agent-verified/).
      const pub = (lb.ai_agents_with_public_accounts || {}).published || {};
      for (const r of pub.agents || []) rows.push({ r, section: "agents", list: "published", as_of: pub.as_of, data: pub.data });
      const addrOf = (r) => String(r.address || (String(r.url || r.profile_url || "").match(/0x[0-9a-fA-F]{40}/) || [""])[0]).toLowerCase();
      const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const idx = (q.match(/public-pools\/(\d{6,})/) || [])[1] || (/^\d{6,}$/.test(q) ? q : "");
      const hit = idx ? rows.find((x) => x.r.index != null && String(x.r.index) === idx) : addr ? rows.find((x) => addrOf(x.r) === addr)
        : rows.find((x) => norm(x.r.name) === norm(q)) || rows.find((x) => norm(q).length >= 4 && norm(x.r.name).includes(norm(q)));
      const page = lb.page || "https://tradingagentstack.com/ai-trading-leaderboard/";
      if (!hit) return { result: { status: "not_tracked", query: q, note: "We only show records we compute ourselves from public venue data. This vault or wallet is not tracked yet.", get_verified: "https://tradingagentstack.com/get-your-ai-agent-verified/", page }, sources: [page], ...base };
      const record = { ...hit.r };
      const dropOf = (x) => (x == null ? null : Math.abs(x) < 0.1 ? ["Calm", "under 10%"] : Math.abs(x) <= 0.3 ? ["Normal", "10% to 30%"] : Math.abs(x) <= 0.6 ? ["Rough", "30% to 60%"] : ["Wild", "over 60%"]);
      if (!record.worst_drop_badge && dropOf(record.max_drawdown)) [record.worst_drop_badge, record.worst_drop_range] = dropOf(record.max_drawdown);  // agents (before the hash): same thresholds as build_drop_labels.py
      const canon = JSON.stringify(record, Object.keys(record).sort());
      let sha256 = null;
      try { const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(canon)); sha256 = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join(""); } catch (e) { sha256 = null; }
      const agent = hit.section === "agents", pm = agent && record.venue === "polymarket";
      const asOf = String(hit.as_of || meta.generated || "").slice(0, 10);
      const fresh = /^\d{4}-\d{2}-\d{2}$/.test(asOf) ? new Date(Date.parse(asOf + "T00:00:00Z") + 2 * 864e5).toISOString().slice(0, 10) : null;
      // 2026-12-14: the boards' tiers instead of the old 30% gate. listing: listed (from day 30), tracking_too_short, or published (an agent).
      const listing = hit.list === "tracking" ? "tracking_too_short" : hit.list === "published" ? "published" : "listed";
      const drop = record.worst_drop_badge || null, proven = typeof record.proven === "boolean" ? record.proven : null;
      const status = { listing, worst_drop: drop ? { badge: drop, range: record.worst_drop_range || null } : null, record_length: record.record_badge || null,
        proven, why_not_proven: record.why_not_proven || null, fresh_until: fresh, stale: fresh ? Date.now() > Date.parse(fresh + "T23:59:59Z") : null,
        meaning: listing === "tracking_too_short" ? "Tracked from share prices we save daily, but our record is shorter than 30 days, so it is not listed on the board yet."
          : listing === "published" ? "Tracked from the account its operator publishes, computed by us from the venue's public data."
          : `Listed on its board by return${drop ? `; worst drop ${drop}${record.worst_drop_range ? " (" + record.worst_drop_range + ")" : ""}` : ""}${record.record_badge ? `; ${record.record_badge} of record` : ""}${proven ? "; Proven" : ""}. The worst drop is a badge, never a cut.`,
        refreshed: "daily; a record not refreshed by fresh_until is stale, and one we stop tracking comes back as not_tracked" };
      const acct = addrOf(record), from = hit.from || (pm ? "https://data-api.polymarket.com/v2" : "https://api.hyperliquid.xyz/info");
      return { result: { status: "tracked", section: hit.section, record,
        verification: { evidence_grade: "A: computed by TradingAgentStack from the venue's public API", computed_from: from, ...(agent ? { account_address: acct || null, venue: record.venue || "hyperliquid", official_source: record.official_source || null } : record.index != null ? { pool_index: String(record.index), vault_address: null } : { vault_address: acct || null }),
          window: { from: record.window_from, to: record.window_to }, as_of: hit.as_of || meta.generated, status, record_sha256: sha256, hash_of: "JSON of record with keys sorted",
          rules: lb.performance_rules || null, security_gate: lb.security_gate || null,
          attestation: { status: "unsigned", reason: "the hosted endpoint https://tradingagentstack.com/api/mcp adds a signed JWT over record_sha256", issuer: ATTEST_ISSUER, jwks: ATTEST_JWKS, alg: "ES256", verify: "https://tradingagentstack.com/mcp/#verify" } },
        units: pm ? "roi and win_rate_closed are fractions (0.245 = +24.5%); money_in_usd and PnL in US dollars" : "return, btc_return, max_drawdown and return_30d are fractions (0.245 = +24.5%); tvl_usd in US dollars", method: lb.method || null, page },
        sources: [...new Set([page, from, record.url, record.profile_url, record.official_source, hit.data].filter((u) => typeof u === "string" && u.startsWith("http")))], ...base, last_checked: hit.as_of || meta.generated };
    }
    default: throw new Error("Unknown tool: " + name);
  }
}
// Minimal JSON-RPC handler (used by the hosted endpoint; stateless streamable HTTP, JSON responses).
export async function handleRpc(msg, fallback) {
  const { id, method, params = {} } = msg;
  const ok = (result) => ({ jsonrpc: "2.0", id, result });
  if (id === undefined || id === null) return null; // notification
  try {
    if (method === "initialize") return ok({ protocolVersion: ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"].includes(params.protocolVersion) ? params.protocolVersion : "2025-06-18", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "tradingagentstack", version: VERSION }, instructions: INSTRUCTIONS });
    if (method === "ping") return ok({});
    if (method === "tools/list") return ok({ tools: TOOLS.map((t) => ({ ...t, title: TITLES[t.name], annotations: { title: TITLES[t.name], readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } })) });
    if (method === "tools/call") {
      try { const r = await callTool(params.name, params.arguments || {}, fallback); return ok({ content: [{ type: "text", text: JSON.stringify(r, null, 1) }], structuredContent: r }); }
      catch (e) { return ok({ content: [{ type: "text", text: e.message + " " + DISCLAIMER }], isError: true }); }
    }
    return { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found: " + method } };
  } catch (e) { return { jsonrpc: "2.0", id, error: { code: -32603, message: e.message } }; }
}
