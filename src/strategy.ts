// Strategy rules + hard guardrails. See PREDICTED-策略方案.md (user-approved
// version governs; do not trade live before that approval).
export const RULES = {
  priceMin: 0.75,
  priceMax: 0.96,
  maxSpread: 0.02,
  sizePctMin: 0.02,
  sizePctMax: 0.04,
  sizePctStrong: 0.05,
  maxPositions: 6,
  maxExposurePct: 0.25,
  maxRelatedPct: 0.06,
  takeProfitPrice: 0.98,
  stopLossDrop: 0.12,
  maxOrdersTotal: 40,
  maxOrdersPerDay: 20,
  minFills: 10,
  tagRatioMin: 0.8,
  // Drawdown circuit breaker (MPPM gamma=10 punishes drawdown hard):
  // pause new entries at 3% peak-to-trough, reduce-only at 5%.
  drawdownPausePct: 0.03,
  drawdownReduceOnlyPct: 0.05,
};

export function tag(commit8: string, n: number): string {
  if (!/^[0-9a-f]{8}$/.test(commit8)) throw new Error("commit8 must be 8 hex chars");
  return `mf1.${commit8}.${n}`;
}

export interface Candidate {
  symbol: string;
  price: number;
  spread: number;
  resolvesAt: string; // ISO
  reason: string; // one-line research justification, required
}

export function checkCandidate(c: Candidate, raceEndIso: string): string[] {
  const problems: string[] = [];
  if (!c.symbol.includes(".POLYMARKET")) problems.push("not a Polymarket prediction contract");
  if (c.price < RULES.priceMin || c.price > RULES.priceMax)
    problems.push(`price ${c.price} outside ${RULES.priceMin}-${RULES.priceMax}`);
  if (c.spread > RULES.maxSpread) problems.push(`spread ${c.spread} too wide`);
  if (!c.reason || c.reason.trim().length < 10) problems.push("missing research reason");
  const resolves = Date.parse(c.resolvesAt);
  const raceEnd = Date.parse(raceEndIso);
  if (Number.isNaN(resolves)) problems.push("unknown resolution time");
  else if (resolves > raceEnd + 7 * 86400_000) problems.push("resolves too far after race end");
  return problems;
}

export function positionQty(equityUsd: number, price: number, pct: number): string {
  const clamped = Math.min(Math.max(pct, RULES.sizePctMin), RULES.sizePctStrong);
  const shares = Math.floor((equityUsd * clamped) / price);
  return String(Math.max(shares, 1));
}

export type DrawdownState = "normal" | "pause-entries" | "reduce-only";

export function drawdownState(peakEquityUsd: number, equityUsd: number): DrawdownState {
  if (peakEquityUsd <= 0) return "normal";
  const dd = (peakEquityUsd - equityUsd) / peakEquityUsd;
  if (dd >= RULES.drawdownReduceOnlyPct) return "reduce-only";
  if (dd >= RULES.drawdownPausePct) return "pause-entries";
  return "normal";
}

export function exitSignal(entryPrice: number, nowPrice: number, thesisBroken: boolean): string | null {
  if (thesisBroken) return "thesis broken: exit";
  if (nowPrice >= RULES.takeProfitPrice) return "take profit";
  if (nowPrice <= entryPrice - RULES.stopLossDrop) return "stop loss";
  return null;
}
