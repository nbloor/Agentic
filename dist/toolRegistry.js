export class ToolRegistry {
    tools = new Map();
    audit;
    constructor(audit = () => undefined) {
        this.audit = audit;
    }
    register(tool) {
        if (this.tools.has(tool.name)) {
            throw new Error(`Tool "${tool.name}" is already registered`);
        }
        this.tools.set(tool.name, tool);
    }
    list() {
        return [...this.tools.values()];
    }
    toOpenAITools() {
        return this.list().map(({ name, description, parameters }) => ({
            type: "function",
            name,
            description,
            parameters,
        }));
    }
    async execute(name, argumentsJson, context) {
        const tool = this.tools.get(name);
        if (!tool) {
            return { ok: false, error: `Unknown tool: ${name}` };
        }
        let args;
        try {
            args = JSON.parse(argumentsJson);
        }
        catch {
            return { ok: false, error: "Tool arguments were not valid JSON" };
        }
        if (tool.permission !== "automatic") {
            this.audit({
                requestId: context.requestId,
                businessId: context.businessId,
                toolName: name,
                arguments: args,
                outcome: "blocked",
                timestamp: new Date().toISOString(),
                error: `Tool requires "${tool.permission}" approval`,
            });
            return { ok: false, error: `Action "${name}" requires ${tool.permission}` };
        }
        try {
            const result = await tool.execute(args, context);
            this.audit({
                requestId: context.requestId,
                businessId: context.businessId,
                toolName: name,
                arguments: args,
                outcome: "success",
                timestamp: new Date().toISOString(),
            });
            return { ok: true, result };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : "Tool execution failed";
            this.audit({
                requestId: context.requestId,
                businessId: context.businessId,
                toolName: name,
                arguments: args,
                outcome: "error",
                timestamp: new Date().toISOString(),
                error: message,
            });
            return { ok: false, error: message };
        }
    }
}
