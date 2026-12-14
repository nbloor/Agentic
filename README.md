# StarNet Central Agent

The initial implementation of the StarNet central AI agent.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run build
npm test
```

Add your real `OPENAI_API_KEY` to `.env`. The `dev` and `serve` scripts load that
file automatically. Keep `.env` private; only commit `.env.example`. Leave the API
key blank to use the local demo response adapter.

The local demo uses `DEV_API_KEY=dev`. The demo widget sends this token automatically.
This token is for local development only and is not production authentication.
When the OpenAI key is configured, API requests must include:

```text
Authorization: Bearer dev
```

## Run

```powershell
npm run dev
```

## Local chat server

```powershell
npm run serve
```

Open `http://localhost:3000` for the demo chat widget.

API endpoints:

- `POST /api/v1/chat`
- `GET /api/v1/businesses/:businessId/customers`
- `POST /api/v1/businesses/:businessId/customers`
- `GET /api/v1/businesses/:businessId/knowledge`
- `POST /api/v1/businesses/:businessId/knowledge`
- `GET /api/v1/businesses/:businessId/conversations/:conversationId`

This local implementation uses tenant-scoped in-memory repositories. It is suitable for
development and tests; replace the repositories with PostgreSQL for persistent storage.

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