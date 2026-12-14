import OpenAI from "openai";
export function createOpenAIResponsesClient(apiKey) {
    const client = new OpenAI({ apiKey });
    return {
        async create(params) {
            return await client.responses.create(params);
        },
    };
}
