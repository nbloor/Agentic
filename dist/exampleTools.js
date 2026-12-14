export function registerExampleTools(registry) {
    registry.register({
        name: "get_business_info",
        description: "Get public business information for the current tenant.",
        permission: "automatic",
        parameters: {
            type: "object",
            properties: {},
            additionalProperties: false,
        },
        execute: async (_args, context) => ({
            businessId: context.businessId,
            name: "Example StarNet Business",
            hours: "Monday-Friday 9:00 AM-5:00 PM",
            services: ["Consultation", "Standard appointment"],
        }),
    });
    registry.register({
        name: "check_availability",
        description: "Check available appointment times for the current tenant.",
        permission: "automatic",
        parameters: {
            type: "object",
            properties: {
                date: { type: "string", description: "ISO date, for example 2026-12-15" },
                service: { type: "string" },
            },
            required: ["date"],
            additionalProperties: false,
        },
        execute: async (args, context) => ({
            businessId: context.businessId,
            date: args.date,
            availableTimes: ["09:00", "11:30", "14:00"],
        }),
    });
    registry.register({
        name: "create_customer",
        description: "Create or return a customer profile for the current tenant.",
        permission: "automatic",
        parameters: {
            type: "object",
            properties: {
                name: { type: "string" },
                phone: { type: ["string", "null"] },
                email: { type: ["string", "null"] },
            },
            required: ["name"],
            additionalProperties: false,
        },
        execute: async (args, context) => ({
            customerId: "customer-demo-1",
            businessId: context.businessId,
            name: args.name,
            phone: args.phone ?? null,
            email: args.email ?? null,
        }),
    });
    registry.register({
        name: "send_sms",
        description: "Send an SMS to a customer. SMS delivery requires approval in production.",
        permission: "approval_required",
        parameters: {
            type: "object",
            properties: {
                to: { type: "string" },
                body: { type: "string" },
            },
            required: ["to", "body"],
            additionalProperties: false,
        },
        execute: async () => {
            throw new Error("This demo tool is not configured");
        },
    });
}
