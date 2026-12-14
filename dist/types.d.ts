export type ToolPermission = "automatic" | "approval_required" | "restricted";
export interface ToolContext {
    businessId: string;
    userId?: string;
    channel: "chat" | "sms" | "dashboard";
    requestId: string;
}
export interface ToolDefinition {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
    permission: ToolPermission;
    execute: (args: Record<string, unknown>, context: ToolContext) => Promise<unknown>;
}
export interface AuditEntry {
    requestId: string;
    businessId: string;
    toolName: string;
    arguments: Record<string, unknown>;
    outcome: "success" | "error" | "blocked";
    timestamp: string;
    error?: string;
}
export interface AgentRequest {
    businessId: string;
    message: string;
    channel?: "chat" | "sms" | "dashboard";
    userId?: string;
    requestId?: string;
}
