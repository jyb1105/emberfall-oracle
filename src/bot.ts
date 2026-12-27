// Daily check runner. DRY RUN by default: prints account/positions and
// candidate checks, places nothing. Live trading needs --live plus a
// reviewed plan, and the user's prior strategy approval.
import { api } from "./client.ts";
import { RULES, checkCandidate } from "./strategy.ts";

const live = process.argv.includes("--live");
const key = process.env.CT_API_KEY;
const RACE_END = "2027-01-03T07:47:00+08:00";

async function main() {
  console.log(live ? "LIVE mode" : "DRY RUN (no orders will be placed)");
  const status = await api.getStatus();
  const pred = status.classes?.find((c: any) => c.asset_class === "prediction");
  console.log("prediction class:", pred?.state ?? "unknown");
  if (!key) {
    console.log("CT_API_KEY not set: skipping account/positions. Register first, store key outside repo.");
    return;
  }
  const account = await api.getAccount(key);
  console.log("account:", JSON.stringify(account));
  const positions = await api.listPositions(key);
  console.log("positions:", JSON.stringify(positions));
  console.log(`guardrails: <=${RULES.maxOrdersTotal} orders, >=${RULES.minFills} fills, price ${RULES.priceMin}-${RULES.priceMax}`);
  // Candidate screening is research-driven: fill plan.json by hand/agent
  // research, each entry must pass checkCandidate before any live order.
  void checkCandidate;
  void RACE_END;
  if (live) throw new Error("live path intentionally gated: add reviewed plan execution after user approval");
}

main().catch((e) => { console.error(e); process.exit(1); });
