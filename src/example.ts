import { CentralAgent } from "./centralAgent.js";
import { registerExampleTools } from "./exampleTools.js";
import { createOpenAIResponsesClient } from "./openaiAdapter.js";
import { ToolRegistry } from "./toolRegistry.js";
import type { AuditEntry } from "./types.js";

const audit: AuditEntry[] = [];
const registry = new ToolRegistry((entry) => audit.push(entry));
registerExampleTools(registry);

const agent = new CentralAgent(registry, createOpenAIResponsesClient(), {
  model: process.env.OPENAI_MODEL,
});

const response = await agent.handle({
  businessId: "business-demo",
  message: "What are your hours?",
  channel: "chat",
});

console.log(response.text);
console.log(JSON.stringify(audit, null, 2));
