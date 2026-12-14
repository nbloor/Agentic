import { describe, expect, it, vi } from "vitest";
import { CentralAgent, type ResponsesClient } from "./centralAgent.js";
import { ToolRegistry } from "./toolRegistry.js";
import type { AuditEntry } from "./types.js";

describe("ToolRegistry", () => {
  it("enforces tenant context and records successful execution", async () => {
    const audit: AuditEntry[] = [];
    const registry = new ToolRegistry((entry) => audit.push(entry));
    registry.register({
      name: "get_customer",
      description: "Get a customer",
      permission: "automatic",
      parameters: { type: "object", properties: {}, additionalProperties: false },
      execute: async (_args, context) => ({ businessId: context.businessId }),
    });

    const result = await registry.execute(
      "get_customer",
      "{}",
      { businessId: "business-a", channel: "chat", requestId: "request-1" },
    );

    expect(result).toEqual({ ok: true, result: { businessId: "business-a" } });
    expect(audit[0].outcome).toBe("success");
  });

  it("blocks tools that require approval", async () => {
    const registry = new ToolRegistry();
    registry.register({
      name: "send_sms",
      description: "Send SMS",
      permission: "approval_required",
      parameters: { type: "object", properties: {} },
      execute: vi.fn(),
    });

    const result = await registry.execute(
      "send_sms",
      "{}",
      { businessId: "business-a", channel: "sms", requestId: "request-2" },
    );

    expect(result).toEqual({
      ok: false,
      error: 'Action "send_sms" requires approval_required',
    });
  });
});

describe("CentralAgent", () => {
  it("executes a tool call and returns the final model response", async () => {
    const registry = new ToolRegistry();
    registry.register({
      name: "get_business_info",
      description: "Get business information",
      permission: "automatic",
      parameters: { type: "object", properties: {} },
      execute: async (_args, context) => ({
        businessId: context.businessId,
        hours: "9-5",
      }),
    });

    const create = vi
      .fn()
      .mockResolvedValueOnce({
        output: [{
          type: "function_call",
          name: "get_business_info",
          arguments: "{}",
          call_id: "call-1",
        }],
      })
      .mockResolvedValueOnce({
        output: [{
          type: "message",
          content: [{ type: "output_text", text: "We are open 9-5." }],
        }],
      });

    const client: ResponsesClient = { create };
    const agent = new CentralAgent(registry, client);
    const result = await agent.handle({
      businessId: "business-a",
      message: "What are your hours?",
      requestId: "request-3",
    });

    expect(result.text).toBe("We are open 9-5.");
    expect(create).toHaveBeenCalledTimes(2);
  });
});
