export interface KnowledgeDocument {
    id: string;
    businessId: string;
    title: string;
    content: string;
    updatedAt: string;
}
export interface Customer {
    id: string;
    businessId: string;
    name: string;
    phone: string | null;
    email: string | null;
    status: "New" | "Contacted" | "Qualified" | "Appointment Scheduled" | "Converted" | "Lost" | "Do Not Contact";
    createdAt: string;
    updatedAt: string;
}
export interface ConversationMessage {
    id: string;
    businessId: string;
    conversationId: string;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
}
export declare class InMemoryKnowledgeRepository {
    private readonly documents;
    upsert(document: Omit<KnowledgeDocument, "id" | "updatedAt"> & {
        id?: string;
    }): KnowledgeDocument;
    list(businessId: string): KnowledgeDocument[];
    search(businessId: string, query: string, limit?: number): KnowledgeDocument[];
}
export declare class InMemoryCustomerRepository {
    private readonly customers;
    create(businessId: string, input: {
        name: string;
        phone?: string | null;
        email?: string | null;
    }): Customer;
    findById(businessId: string, id: string): Customer | undefined;
    findByPhone(businessId: string, phone: string): Customer | undefined;
    list(businessId: string): Customer[];
}
export declare class InMemoryConversationRepository {
    private readonly messages;
    append(businessId: string, conversationId: string, role: "user" | "assistant", content: string): ConversationMessage;
    list(businessId: string, conversationId: string): ConversationMessage[];
}
