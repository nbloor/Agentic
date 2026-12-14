import type { AgentRequest } from "./types.js";
import type { ToolRegistry } from "./toolRegistry.js";
export interface ResponsesClient {
    create(params: {
        model: string;
        instructions: string;
        input: unknown[];
        tools: Array<{
            type: "function";
            name: string;
            description: string;
            parameters: Record<string, unknown>;
        }>;
    }): Promise<{
        output: Array<Record<string, unknown>>;
    }>;
}
export interface CentralAgentOptions {
    model?: string;
    maxToolRounds?: number;
}
export declare class CentralAgent {
    private readonly registry;
    private readonly client;
    private readonly options;
    constructor(registry: ToolRegistry, client: ResponsesClient, options?: CentralAgentOptions);
    handle(request: AgentRequest): Promise<{
        text: string;
        requestId: string;
    }>;
}
