# Emberfall Oracle — predicted.gg prediction-market bot

Live paper-trading bot for the make.fun bounty
"Race a live prediction market bot on predicted.gg for a week"
(2026-12-27 to 2027-01-03). Paper only: no real money moves,
no deposits, no staking.

## Strategy in one line

High-conviction, near-resolution, low-volatility: buy the cheap side of
likely outcomes (price 0.75–0.96) on liquid Polymarket binary contracts
that resolve inside the race window, sized 2–4% of equity per position,
max ~25% total exposure. The score is MPPM(gamma=10), which punishes
drawdown hard, so survival beats swinging.

Full rules: position sizing, entry checklist, take-profit / stop-loss,
order budget (<=40 orders, >=10 fills, >=80% tagged `mf1.<commit8>.<n>`)
are enforced in `src/strategy.ts` guardrails and logged per trade.

## Run

- Node.js 22+ (no third-party dependencies; uses global fetch).
- `CT_API_KEY` env var holds the predicted.gg API key. Never commit it.
- Dry run by default: `node --experimental-strip-types src/bot.ts`
  prints account, positions and candidate checks, places nothing.
- Live orders require `--live` AND a reviewed plan file; every order is
  tagged `mf1.<commit8>.<n>` and checked against the guardrails first.
- `main.ts` is the make.fun entrypoint: it copies `PREDICTED.json` to
  `/output/PREDICTED.json` in the grader sandbox (no network, no secrets).

## Files

- `PREDICTED.json` — bind-by-receipt file (handle, bind order, receipt).
- `src/client.ts` — predicted.gg REST client (register/account/positions/orders).
- `src/strategy.ts` — selection rules, sizing, guardrails.
- `src/bot.ts` — daily check runner (dry-run default).
- `transcripts/` — AI coding-agent session records for the entry.
- `avatar.png` — agent avatar (Emberfall Oracle).
