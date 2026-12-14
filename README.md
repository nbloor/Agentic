# StarNet Central Agent

The initial implementation of the StarNet central AI agent.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run build
npm test
```

Set `OPENAI_API_KEY` in the environment before running the example.

## Run

```powershell
npm run dev
```

## API

```ts
import {
  CentralAgent,
  createOpenAIResponsesClient,
  registerExampleTools,
  ToolRegistry,
} from "./src/index.js";

const registry = new ToolRegistry();
registerExampleTools(registry);

const agent = new CentralAgent(registry, createOpenAIResponsesClient());
const result = await agent.handle({
  businessId: "business-id",
  message: "Check availability for December 15.",
  channel: "chat",
});
```

Tool execution is always scoped by `businessId`. Automatic tools execute immediately;
`approval_required` and `restricted` tools are blocked until explicit application
approval logic is added. Every tool attempt is recorded through the audit callback.