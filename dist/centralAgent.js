import { randomUUID } from "node:crypto";
export class CentralAgent {
    registry;
    client;
    options;
    constructor(registry, client, options = {}) {
        this.registry = registry;
        this.client = client;
        this.options = options;
    }
    async handle(request) {
        const requestId = request.requestId ?? randomUUID();
        const context = {
            businessId: request.businessId,
            userId: request.userId,
            channel: request.channel ?? "chat",
            requestId,
        };
        const instructions = [
            "You are the StarNet central business agent.",
            "Help customers and employees using only the provided tools.",
            "Never expose or bypass backend permissions.",
            `Act only within businessId "${request.businessId}".`,
            "Ask for missing information. Do not invent customer, appointment, or business data.",
        ].join("\n");
        const input = [{ role: "user", content: request.message }];
        const maxToolRounds = this.options.maxToolRounds ?? 8;
        for (let round = 0; round <= maxToolRounds; round += 1) {
            const response = await this.client.create({
                model: this.options.model ?? "gpt-5-mini",
                instructions,
                input,
                tools: this.registry.toOpenAITools(),
            });
            const functionCalls = response.output.filter((item) => item.type === "function_call");
            if (functionCalls.length === 0) {
                const message = response.output
                    .filter((item) => item.type === "message")
                    .flatMap((item) => item.content ?? [])
                    .filter((part) => part.type === "output_text")
                    .map((part) => part.text ?? "")
                    .join("");
                return { text: message || "I could not generate a response.", requestId };
            }
            if (round === maxToolRounds) {
                return {
                    text: "I could not safely complete this request after the permitted tool calls.",
                    requestId,
                };
            }
            input.push(...response.output);
            for (const call of functionCalls) {
                const name = String(call.name ?? "");
                const argumentsJson = String(call.arguments ?? "{}");
                const callId = String(call.call_id ?? "");
                const executed = await this.registry.execute(name, argumentsJson, context);
                input.push({
                    type: "function_call_output",
                    call_id: callId,
                    output: JSON.stringify(executed),
                });
            }
        }
        return { text: "I could not complete this request.", requestId };
    }
}
