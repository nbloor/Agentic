import type { AuditEntry, ToolContext, ToolDefinition } from "./types.js";
export declare class ToolRegistry {
    private readonly tools;
    private readonly audit;
    constructor(audit?: (entry: AuditEntry) => void);
    register(tool: ToolDefinition): void;
    list(): ToolDefinition[];
    toOpenAITools(): Array<{
        type: "function";
        name: string;
        description: string;
        parameters: Record<string, unknown>;
    }>;
    execute(name: string, argumentsJson: string, context: ToolContext): Promise<{
        ok: true;
        result: unknown;
    } | {
        ok: false;
        error: string;
    }>;
}
