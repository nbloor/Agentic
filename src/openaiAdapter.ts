import OpenAI from "openai";
import type { ResponsesClient } from "./centralAgent.js";

export function createOpenAIResponsesClient(apiKey?: string): ResponsesClient {
  const client = new OpenAI({ apiKey });

  return {
    async create(params) {
      return await client.responses.create(params as never) as unknown as {
        output: Array<Record<string, unknown>>;
      };
    },
  };
}
