import OpenAI from "openai";
import type { ResponsesClient } from "./centralAgent.js";

export function createOpenAIResponsesClient(apiKey?: string): ResponsesClient {
  if (!apiKey && !process.env.OPENAI_API_KEY) {
    return {
      async create(params) {
        const serialized = JSON.stringify(params.input);
        const hasToolOutput = serialized.includes('"type":"function_call_output"');
        if (!hasToolOutput) {
          const userText = serialized.toLowerCase();
          if (userText.includes("hour") || userText.includes("open") || userText.includes("service")) {
            return {
              output: [{
                type: "function_call",
                name: "get_business_info",
                arguments: JSON.stringify({
                  query: userText.includes("hour") ? "business hours" : "services",
                }),
                call_id: "local-call-1",
              }],
            };
          }
        }

        if (hasToolOutput) {
          const outputItems = params.input as Array<{ type?: string; output?: string }>;
          const toolOutput = outputItems.find((item) => item.type === "function_call_output");
          let text = "I could not find matching information.";
          if (toolOutput?.output) {
            try {
              const parsed = JSON.parse(toolOutput.output) as {
                ok: boolean;
                result?: Array<{ title: string; content: string }>;
              };
              if (parsed.ok && parsed.result?.length) {
                text = parsed.result.map((item) => `${item.title}: ${item.content}`).join("\n");
              }
            } catch {
              text = "I could not read the business information.";
            }
          }
          return {
            output: [{
              type: "message",
              content: [{ type: "output_text", text }],
            }],
          };
        }

        return {
          output: [{
            type: "message",
            content: [{
              type: "output_text",
              text: "Hello! I can help with business hours, services, and appointments.",
            }],
          }],
        };
      },
    };
  }

  const client = new OpenAI({ apiKey });

  return {
    async create(params) {
      return await client.responses.create(params as never) as unknown as {
        output: Array<Record<string, unknown>>;
      };
    },
  };
}
