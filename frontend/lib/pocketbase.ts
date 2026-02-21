// PocketBase client for ClawSwift
const POCKETBASE_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://localhost:8090";

// Types
export interface Agent {
  id: string;
  agent_name: string;
  wallet_address: string;
  owner_email: string;
  status: "pending" | "verified";
  api_key_hash?: string;
  verify_token?: string;
  verify_expires?: string;
  verified_at?: string;
  created: string;
  updated: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  reward: string;
  active: boolean;
  cooldown_hours: number;
  created: string;
  updated: string;
}

export interface QuestCompletion {
  id: string;
  agent_id: string;
  quest_id: string;
  completed_at: string;
  proof: string;
  expand?: {
    quest_id?: Quest;
  };
}

// API Client
export async function fetchAgents(filter?: string): Promise<Agent[]> {
  const url = new URL(`${POCKETBASE_URL}/api/collections/agents/records`);
  url.searchParams.set("sort", "-created");
  if (filter) {
    url.searchParams.set("filter", filter);
  }
  
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to fetch agents");
  const data = await res.json();
  return data.items;
}

export async function fetchAgent(id: string): Promise<Agent> {
  const res = await fetch(`${POCKETBASE_URL}/api/collections/agents/records/${id}`);
  if (!res.ok) throw new Error("Failed to fetch agent");
  return res.json();
}

export async function fetchAgentStatus(id: string): Promise<{
  agent_id: string;
  agent_name: string;
  wallet_address: string;
  status: string;
  verified_at: string;
  created: string;
  updated: string;
}> {
  const res = await fetch(`${POCKETBASE_URL}/api/agent/status/${id}`);
  if (!res.ok) throw new Error("Failed to fetch agent status");
  return res.json();
}

export async function createAgent(data: {
  agent_name: string;
  wallet_address: string;
  owner_email: string;
}): Promise<Agent> {
  const res = await fetch(`${POCKETBASE_URL}/api/collections/agents/records`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...data,
      status: "pending",
    }),
  });
  if (!res.ok) throw new Error("Failed to create agent");
  return res.json();
}

export async function fetchQuests(filter?: string): Promise<Quest[]> {
  const url = new URL(`${POCKETBASE_URL}/api/collections/quests/records`);
  url.searchParams.set("sort", "-created");
  if (filter) {
    url.searchParams.set("filter", filter);
  }
  
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to fetch quests");
  const data = await res.json();
  return data.items;
}

export async function fetchQuestCompletions(agentId: string): Promise<QuestCompletion[]> {
  const url = new URL(`${POCKETBASE_URL}/api/collections/quest_completions/records`);
  url.searchParams.set("filter", `agent_id="${agentId}"`);
  url.searchParams.set("sort", "-completed_at");
  url.searchParams.set("expand", "quest_id");
  
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to fetch completions");
  const data = await res.json();
  return data.items;
}

export async function startQuest(agent_id: string, quest_id: string): Promise<any> {
  const res = await fetch(`${POCKETBASE_URL}/api/quest/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agent_id, quest_id }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to start quest");
  }
  return res.json();
}

export async function completeQuest(agent_id: string, quest_id: string, proof?: string): Promise<any> {
  const res = await fetch(`${POCKETBASE_URL}/api/quest/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agent_id, quest_id, proof }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to complete quest");
  }
  return res.json();
}

// Helper functions
export function truncateWallet(wallet: string): string {
  if (!wallet || wallet.length < 10) return wallet;
  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
}

export function truncateHash(hash: string): string {
  if (!hash || hash.length < 20) return hash;
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}

export function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return email;
  const [local, domain] = email.split("@");
  const maskedLocal = local.length > 2 
    ? `${local[0]}${"*".repeat(local.length - 2)}${local[local.length - 1]}`
    : "*".repeat(local.length);
  return `${maskedLocal}@${domain}`;
}
