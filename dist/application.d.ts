import { CentralAgent, type ResponsesClient } from "./centralAgent.js";
import { InMemoryConversationRepository, InMemoryCustomerRepository, InMemoryKnowledgeRepository, type Customer, type KnowledgeDocument } from "./repositories.js";
import { ToolRegistry } from "./toolRegistry.js";
import type { AuditEntry } from "./types.js";
export interface ChatResult {
    requestId: string;
    conversationId: string;
    text: string;
}
export declare class StarNetApplication {
    readonly knowledge: InMemoryKnowledgeRepository;
    readonly customers: InMemoryCustomerRepository;
    readonly conversations: InMemoryConversationRepository;
    readonly audit: AuditEntry[];
    readonly registry: ToolRegistry;
    readonly agent: CentralAgent;
    constructor(client: ResponsesClient);
    seedDemoBusiness(businessId: string): void;
    private registerTools;
    chat(input: {
        businessId: string;
        message: string;
        conversationId?: string;
    }): Promise<ChatResult>;
    createCustomer(businessId: string, input: {
        name: string;
        phone?: string | null;
        email?: string | null;
    }): Customer;
    upsertKnowledge(businessId: string, input: {
        title: string;
        content: string;
        id?: string;
    }): KnowledgeDocument;
}
