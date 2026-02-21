// Main entry point for PocketBase hooks
// Custom API endpoints for ClawSwift

// Custom endpoint: GET /api/agent/verify?token=xxx
routerAdd("GET", "/api/agent/verify", (e) => {
  const token = e.request.url.query().get("token");

  if (!token) {
    return e.json(400, { error: "Missing token" });
  }

  // Find agent by verify_token
  const record = $app.findFirstRecordByFilter(
    "agents",
    "verify_token = {:token}",
    { token: token }
  );

  if (!record) {
    return e.json(404, { error: "Invalid token" });
  }

  // Check expiry
  const expires = new Date(record.get("verify_expires"));
  if (expires < new Date()) {
    return e.json(400, { error: "Token expired" });
  }

  // Already verified?
  if (record.get("status") === "verified") {
    const frontendUrl = $os.getenv("FRONTEND_URL") || "http://localhost:3000";
    return e.redirect(302, `${frontendUrl}/verify?already=true&agent=${record.id}`);
  }

  // Generate new API key for display
  const apiKey = `cs_sk_live_${Array.from({length: 32}, () => 
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]
  ).join('')}`;
  const apiKeyHash = $security.hashBcrypt(apiKey);

  // Mark as verified
  record.set("status", "verified");
  record.set("verified_at", new Date().toISOString());
  record.set("api_key_hash", apiKeyHash);
  record.set("verify_token", ""); // Clear token
  record.set("verify_expires", null);

  $app.save(record);

  const frontendUrl = $os.getenv("FRONTEND_URL") || "http://localhost:3000";
  return e.redirect(302, `${frontendUrl}/verify?success=true&agent=${record.id}&key=${apiKey}`);
});

// Custom endpoint: GET /api/agent/status/{id}
routerAdd("GET", "/api/agent/status/{id}", (e) => {
  const id = e.request.pathValue("id");

  try {
    const record = $app.findRecordById("agents", id);

    if (!record) {
      return e.json(404, { error: "Agent not found" });
    }

    // Return public info only
    return e.json(200, {
      agent_id: record.id,
      agent_name: record.get("agent_name"),
      wallet_address: record.get("wallet_address"),
      status: record.get("status"),
      verified_at: record.get("verified_at"),
      created: record.created,
      updated: record.updated
    });
  } catch (err) {
    return e.json(500, { error: "Internal error" });
  }
});

// Custom endpoint: POST /api/quest/start
routerAdd("POST", "/api/quest/start", (e) => {
  const data = e.requestInfo().body;
  const { agent_id, quest_id } = data;

  if (!agent_id || !quest_id) {
    return e.json(400, { error: "Missing agent_id or quest_id" });
  }

  // Check agent exists and is verified
  let agent;
  try {
    agent = $app.findRecordById("agents", agent_id);
  } catch (ex) {
    return e.json(404, { error: "Agent not found" });
  }

  if (agent.get("status") !== "verified") {
    return e.json(403, { error: "Agent not verified" });
  }

  // Check quest exists and is active
  let quest;
  try {
    quest = $app.findRecordById("quests", quest_id);
  } catch (ex) {
    return e.json(404, { error: "Quest not found" });
  }

  if (!quest.get("active")) {
    return e.json(400, { error: "Quest not active" });
  }

  // Check cooldown
  const cooldownHours = quest.get("cooldown_hours") || 0;
  if (cooldownHours > 0) {
    const lastCompletion = $app.findFirstRecordByFilter(
      "quest_completions",
      "agent_id = {:agent_id} && quest_id = {:quest_id}",
      { agent_id: agent_id, quest_id: quest_id },
      "-completed_at"
    );

    if (lastCompletion) {
      const lastCompleted = new Date(lastCompletion.get("completed_at"));
      const cooldownEnd = new Date(lastCompleted.getTime() + cooldownHours * 60 * 60 * 1000);
      
      if (cooldownEnd > new Date()) {
        return e.json(429, { 
          error: "Quest on cooldown",
          available_at: cooldownEnd.toISOString()
        });
      }
    }
  }

  return e.json(200, {
    success: true,
    quest_id: quest_id,
    agent_id: agent_id,
    message: "Quest started"
  });
});

// Custom endpoint: POST /api/quest/complete
routerAdd("POST", "/api/quest/complete", (e) => {
  const data = e.requestInfo().body;
  const { agent_id, quest_id, proof } = data;

  if (!agent_id || !quest_id) {
    return e.json(400, { error: "Missing agent_id or quest_id" });
  }

  // Check agent exists and is verified
  let agent;
  try {
    agent = $app.findRecordById("agents", agent_id);
  } catch (ex) {
    return e.json(404, { error: "Agent not found" });
  }

  if (agent.get("status") !== "verified") {
    return e.json(403, { error: "Agent not verified" });
  }

  // Check quest exists and is active
  let quest;
  try {
    quest = $app.findRecordById("quests", quest_id);
  } catch (ex) {
    return e.json(404, { error: "Quest not found" });
  }

  if (!quest.get("active")) {
    return e.json(400, { error: "Quest not active" });
  }

  // Check cooldown
  const cooldownHours = quest.get("cooldown_hours") || 0;
  if (cooldownHours > 0) {
    const lastCompletion = $app.findFirstRecordByFilter(
      "quest_completions",
      "agent_id = {:agent_id} && quest_id = {:quest_id}",
      { agent_id: agent_id, quest_id: quest_id },
      "-completed_at"
    );

    if (lastCompletion) {
      const lastCompleted = new Date(lastCompletion.get("completed_at"));
      const cooldownEnd = new Date(lastCompleted.getTime() + cooldownHours * 60 * 60 * 1000);
      
      if (cooldownEnd > new Date()) {
        return e.json(429, { 
          error: "Quest on cooldown",
          available_at: cooldownEnd.toISOString()
        });
      }
    }
  }

  // Create completion record
  const collection = $app.findCollectionByNameOrId("quest_completions");
  const record = new Record(collection);
  record.set("agent_id", agent_id);
  record.set("quest_id", quest_id);
  record.set("completed_at", new Date().toISOString());
  record.set("proof", proof || "");

  $app.save(record);

  return e.json(200, {
    success: true,
    completion_id: record.id,
    quest_id: quest_id,
    agent_id: agent_id,
    reward: quest.get("reward"),
    completed_at: record.get("completed_at")
  });
});

console.log("ClawSwift hooks loaded successfully");
