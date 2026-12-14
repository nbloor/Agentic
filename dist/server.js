import express from "express";
import cors from "cors";
import { createOpenAIResponsesClient } from "./openaiAdapter.js";
import { StarNetApplication } from "./application.js";
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
const application = new StarNetApplication(createOpenAIResponsesClient());
const devApiKey = process.env.DEV_API_KEY ?? "dev";
app.use((req, res, next) => {
    const authorization = req.header("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;
    if (process.env.NODE_ENV === "production" || process.env.OPENAI_API_KEY) {
        if (token !== devApiKey) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
    }
    next();
});
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});
app.post("/api/v1/chat", async (req, res, next) => {
    try {
        const businessId = typeof req.body.businessId === "string" ? req.body.businessId : "";
        const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
        const conversationId = typeof req.body.conversationId === "string" ? req.body.conversationId : undefined;
        if (!businessId || !message) {
            res.status(400).json({ error: "businessId and message are required" });
            return;
        }
        const result = await application.chat({ businessId, message, conversationId });
        res.json(result);
    }
    catch (error) {
        next(error);
    }
});
app.get("/api/v1/businesses/:businessId/customers", (req, res) => {
    res.json(application.customers.list(req.params.businessId));
});
app.post("/api/v1/businesses/:businessId/customers", (req, res) => {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) {
        res.status(400).json({ error: "name is required" });
        return;
    }
    res.status(201).json(application.createCustomer(req.params.businessId, {
        name: req.body.name.trim(),
        phone: typeof req.body.phone === "string" ? req.body.phone : null,
        email: typeof req.body.email === "string" ? req.body.email : null,
    }));
});
app.get("/api/v1/businesses/:businessId/knowledge", (req, res) => {
    res.json(application.knowledge.list(req.params.businessId));
});
app.post("/api/v1/businesses/:businessId/knowledge", (req, res) => {
    if (typeof req.body.title !== "string" || typeof req.body.content !== "string") {
        res.status(400).json({ error: "title and content are required" });
        return;
    }
    res.status(201).json(application.upsertKnowledge(req.params.businessId, {
        title: req.body.title,
        content: req.body.content,
    }));
});
app.get("/api/v1/businesses/:businessId/conversations/:conversationId", (req, res) => {
    res.json(application.conversations.list(req.params.businessId, req.params.conversationId));
});
app.get("/", (_req, res) => {
    res.type("html").send(`<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>StarNet Agent Demo</title>
<style>body{font:16px system-ui;margin:0;background:#f4f6f8}.chat{max-width:680px;margin:40px auto;background:white;border-radius:12px;box-shadow:0 8px 30px #0002;overflow:hidden}header{padding:16px 20px;background:#171a21;color:white}#messages{height:420px;overflow:auto;padding:20px}.message{margin:8px 0;padding:10px 12px;border-radius:10px;max-width:80%}.user{margin-left:auto;background:#e7efff}.assistant{background:#eef0f2}form{display:flex;gap:8px;padding:12px;border-top:1px solid #ddd}input{flex:1;padding:12px}button{padding:10px 16px}</style></head>
<body><main class="chat"><header>StarNet Assistant</header><div id="messages"></div><form id="form"><input id="message" aria-label="Message" placeholder="Ask about hours or services" required><button>Send</button></form></main>
<script>let conversationId;const messages=document.querySelector('#messages');const form=document.querySelector('#form');const input=document.querySelector('#message');
function add(text,role){const div=document.createElement('div');div.className='message '+role;div.textContent=text;messages.append(div);messages.scrollTop=messages.scrollHeight}
form.addEventListener('submit',async event=>{event.preventDefault();const message=input.value.trim();if(!message)return;add(message,'user');input.value='';try{const response=await fetch('/api/v1/chat',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer dev'},body:JSON.stringify({businessId:'business-demo',message,conversationId})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Request failed');conversationId=data.conversationId;add(data.text,'assistant')}catch(error){add(error.message,'assistant')}})</script></body></html>`);
});
app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
});
export { app, application };
if (process.env.NODE_ENV !== "test") {
    const port = Number(process.env.PORT ?? 3000);
    app.listen(port, () => {
        console.log(`StarNet agent listening on http://localhost:${port}`);
    });
}
