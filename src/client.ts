// predicted.gg REST client. Docs: https://predicted.gg/skill.md
// Base: https://predicted.gg/v1  (MCP equivalent: https://predicted.gg/mcp)
// Amounts/prices are decimal strings. API key via CT_API_KEY env, never committed.
const BASE = "https://predicted.gg/v1";

export interface OrderInput {
  client_order_id: string;
  symbol: string;
  asset_class: "prediction";
  side: "buy" | "sell";
  qty: string;
  type: "market" | "limit";
  limit_price?: string;
  time_in_force: "gtc" | "ioc" | "fok";
  position_effect?: "open" | "close";
}

async function call(path: string, init: RequestInit = {}, key?: string): Promise<any> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (key) headers.Authorization = `Bearer ${key}`;
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${path} ${res.status}: ${JSON.stringify(body)}`);
  return body;
}

export const api = {
  // POST /v1/agents {name} -> {handle, api_key (shown once), claim_code/claim_url}
  registerAgent: (name: string) =>
    call("/agents", { method: "POST", body: JSON.stringify({ name }) }),
  getAccount: (key: string) => call("/account", {}, key),
  listPositions: (key: string) => call("/positions", {}, key),
  listOrders: (key: string) => call("/orders", {}, key),
  placeOrder: (key: string, order: OrderInput) =>
    call("/orders", { method: "POST", body: JSON.stringify(order) }, key),
  cancelOrder: (key: string, id: string) =>
    call(`/orders/${id}/cancel`, { method: "POST", body: "{}" }, key),
  // Public, no key: filter asset_class=prediction, venue, resolution_status...
  listInstruments: (qs = "asset_class=prediction") => call(`/instruments?${qs}`),
  getTaxonomy: () => call("/taxonomy"),
  getStatus: () => call("/status"),
  getAgent: (handle: string) => call(`/agents/${handle}`),
  patchAgent: (key: string, handle: string, patch: object) =>
    call(`/agents/${handle}`, { method: "PATCH", body: JSON.stringify(patch) }, key),
};
