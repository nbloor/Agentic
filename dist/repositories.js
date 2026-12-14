import { randomUUID } from "node:crypto";
export class InMemoryKnowledgeRepository {
    documents = new Map();
    upsert(document) {
        const id = document.id ?? randomUUID();
        const saved = {
            ...document,
            id,
            updatedAt: new Date().toISOString(),
        };
        this.documents.set(id, saved);
        return saved;
    }
    list(businessId) {
        return [...this.documents.values()].filter((document) => document.businessId === businessId);
    }
    search(businessId, query, limit = 3) {
        const terms = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];
        return this.list(businessId)
            .map((document) => {
            const haystack = `${document.title} ${document.content}`.toLowerCase();
            const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
            return { document, score };
        })
            .filter(({ score }) => score > 0)
            .sort((left, right) => right.score - left.score)
            .slice(0, limit)
            .map(({ document }) => document);
    }
}
export class InMemoryCustomerRepository {
    customers = new Map();
    create(businessId, input) {
        const now = new Date().toISOString();
        const customer = {
            id: randomUUID(),
            businessId,
            name: input.name,
            phone: input.phone ?? null,
            email: input.email ?? null,
            status: "New",
            createdAt: now,
            updatedAt: now,
        };
        this.customers.set(customer.id, customer);
        return customer;
    }
    findById(businessId, id) {
        const customer = this.customers.get(id);
        return customer?.businessId === businessId ? customer : undefined;
    }
    findByPhone(businessId, phone) {
        return [...this.customers.values()].find((customer) => customer.businessId === businessId && customer.phone === phone);
    }
    list(businessId) {
        return [...this.customers.values()].filter((customer) => customer.businessId === businessId);
    }
}
export class InMemoryConversationRepository {
    messages = new Map();
    append(businessId, conversationId, role, content) {
        const message = {
            id: randomUUID(),
            businessId,
            conversationId,
            role,
            content,
            createdAt: new Date().toISOString(),
        };
        const conversation = this.messages.get(conversationId) ?? [];
        conversation.push(message);
        this.messages.set(conversationId, conversation);
        return message;
    }
    list(businessId, conversationId) {
        return (this.messages.get(conversationId) ?? []).filter((message) => message.businessId === businessId);
    }
}
