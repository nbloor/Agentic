import { randomUUID } from "node:crypto";
import { CentralAgent } from "./centralAgent.js";
import { InMemoryConversationRepository, InMemoryCustomerRepository, InMemoryKnowledgeRepository, } from "./repositories.js";
import { ToolRegistry } from "./toolRegistry.js";
export class StarNetApplication {
    knowledge;
    customers;
    conversations;
    audit;
    registry;
    agent;
    constructor(client) {
        this.knowledge = new InMemoryKnowledgeRepository();
        this.customers = new InMemoryCustomerRepository();
        this.conversations = new InMemoryConversationRepository();
        this.audit = [];
        this.registry = new ToolRegistry((entry) => this.audit.push(entry));
        this.registerTools();
        this.agent = new CentralAgent(this.registry, client);
        this.seedDemoBusiness("business-demo");
    }
    seedDemoBusiness(businessId) {
        this.knowledge.upsert({
            businessId,
            title: "Business hours",
            content: "We are open Monday through Friday from 9:00 AM to 5:00 PM.",
        });
        this.knowledge.upsert({
            businessId,
            title: "Services",
            content: "We offer consultations and standard appointments. Consultations usually take 30 minutes.",
        });
    }
    registerTools() {
        this.registry.register({
            name: "get_business_info",
            description: "Get tenant-specific business information and matching knowledge.",
            permission: "automatic",
            parameters: {
                type: "object",
                properties: { query: { type: "string" } },
                required: ["query"],
                additionalProperties: false,
            },
            execute: async (args, context) => {
                const documents = this.knowledge.search(context.businessId, String(args.query));
                return documents.map(({ title, content }) => ({ title, content }));
            },
        });
        this.registry.register({
            name: "check_availability",
            description: "Check available appointment times.",
            permission: "automatic",
            parameters: {
                type: "object",
                properties: { date: { type: "string" } },
                required: ["date"],
                additionalProperties: false,
            },
            execute: async (args, context) => ({
                businessId: context.businessId,
                date: args.date,
                availableTimes: ["09:00", "11:30", "14:00"],
            }),
        });
        this.registry.register({
            name: "create_customer",
            description: "Create a customer profile for the current tenant.",
            permission: "automatic",
            parameters: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    phone: { type: ["string", "null"] },
                    email: { type: ["string", "null"] },
                },
                required: ["name"],
                additionalProperties: false,
            },
            execute: async (args, context) => this.customers.create(context.businessId, {
                name: String(args.name),
                phone: typeof args.phone === "string" ? args.phone : null,
                email: typeof args.email === "string" ? args.email : null,
            }),
        });
        this.registry.register({
            name: "send_sms",
            description: "Send an SMS. This action requires approval until live SMS credentials are configured.",
            permission: "approval_required",
            parameters: {
                type: "object",
                properties: {
                    to: { type: "string" },
                    body: { type: "string" },
                },
                required: ["to", "body"],
                additionalProperties: false,
            },
            execute: async () => {
                throw new Error("SMS execution is not configured");
            },
        });
    }
    async chat(input) {
        const conversationId = input.conversationId ?? randomUUID();
        this.conversations.append(input.businessId, conversationId, "user", input.message);
        const result = await this.agent.handle({
            businessId: input.businessId,
            message: input.message,
            channel: "chat",
        });
        this.conversations.append(input.businessId, conversationId, "assistant", result.text);
        return { ...result, conversationId };
    }
    createCustomer(businessId, input) {
        return this.customers.create(businessId, input);
    }
    upsertKnowledge(businessId, input) {
        return this.knowledge.upsert({ businessId, ...input });
    }
}
