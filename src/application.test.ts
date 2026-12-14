import { describe, expect, it, vi } from "vitest";
import { StarNetApplication } from "./application.js";
import type { ResponsesClient } from "./centralAgent.js";

function createApplication(): StarNetApplication {
  const client: ResponsesClient = {
    create: vi.fn().mockResolvedValue({
      output: [{
        type: "message",
        content: [{ type: "output_text", text: "How can I help?" }],
      }],
    }),
  };
  return new StarNetApplication(client);
}

describe("StarNetApplication", () => {
  it("stores customers only within their tenant", () => {
    const application = createApplication();
    const customer = application.createCustomer("business-a", { name: "Taylor" });

    expect(application.customers.findById("business-a", customer.id)).toEqual(customer);
    expect(application.customers.findById("business-b", customer.id)).toBeUndefined();
  });

  it("searches knowledge only within the requested tenant", () => {
    const application = createApplication();
    application.upsertKnowledge("business-a", {
      title: "Hours",
      content: "Open from 8 AM to 6 PM",
    });
    application.upsertKnowledge("business-b", {
      title: "Hours",
      content: "Open on weekends",
    });

    expect(application.knowledge.search("business-a", "hours")[0].content).toContain("8 AM");
  });

  it("stores conversation history for the same tenant", async () => {
    const application = createApplication();
    const result = await application.chat({
      businessId: "business-a",
      message: "Hello",
    });

    expect(application.conversations.list("business-a", result.conversationId)).toHaveLength(2);
    expect(application.conversations.list("business-b", result.conversationId)).toHaveLength(0);
  });
});
