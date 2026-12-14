import { randomUUID } from "node:crypto";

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

export class InMemoryKnowledgeRepository {
  private readonly documents = new Map<string, KnowledgeDocument>();

  upsert(document: Omit<KnowledgeDocument, "id" | "updatedAt"> & { id?: string }): KnowledgeDocument {
    const id = document.id ?? randomUUID();
    const saved: KnowledgeDocument = {
      ...document,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.documents.set(id, saved);
    return saved;
  }

  list(businessId: string): KnowledgeDocument[] {
    return [...this.documents.values()].filter((document) => document.businessId === businessId);
  }

  search(businessId: string, query: string, limit = 3): KnowledgeDocument[] {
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
  private readonly customers = new Map<string, Customer>();

  create(
    businessId: string,
    input: { name: string; phone?: string | null; email?: string | null },
  ): Customer {
    const now = new Date().toISOString();
    const customer: Customer = {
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

  findById(businessId: string, id: string): Customer | undefined {
    const customer = this.customers.get(id);
    return customer?.businessId === businessId ? customer : undefined;
  }

  findByPhone(businessId: string, phone: string): Customer | undefined {
    return [...this.customers.values()].find(
      (customer) => customer.businessId === businessId && customer.phone === phone,
    );
  }

  list(businessId: string): Customer[] {
    return [...this.customers.values()].filter((customer) => customer.businessId === businessId);
  }
}

export class InMemoryConversationRepository {
  private readonly messages = new Map<string, ConversationMessage[]>();

  append(
    businessId: string,
    conversationId: string,
    role: "user" | "assistant",
    content: string,
  ): ConversationMessage {
    const message: ConversationMessage = {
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

  list(businessId: string, conversationId: string): ConversationMessage[] {
    return (this.messages.get(conversationId) ?? []).filter(
      (message) => message.businessId === businessId,
    );
  }
}
