import swaggerJsdoc from "swagger-jsdoc";
export const openApiSpec = swaggerJsdoc({
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Protected Transaction API",
            version: "1.0.0",
            description: "API for protected transactions, invoices, escalations, partners, analytics, and risk workflows."
        },
        servers: [
            { url: "http://localhost:8080" }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer"
                }
            },
            schemas: {
                ErrorResponse: {
                    type: "object",
                    properties: {
                        error: { type: "string" }
                    }
                },
                InvoiceCreateRequest: {
                    type: "object",
                    required: ["amount", "due_date"],
                    properties: {
                        contract_id: { type: "string", format: "uuid", nullable: true },
                        counterparty_id: { type: "string", format: "uuid", nullable: true },
                        amount: { type: "number" },
                        currency: { type: "string", example: "USD" },
                        due_date: { type: "string", format: "date-time" }
                    }
                },
                CounterpartyCreateRequest: {
                    type: "object",
                    required: ["legal_name"],
                    properties: {
                        legal_name: { type: "string" },
                        email: { type: "string", format: "email", nullable: true },
                        country: { type: "string", nullable: true }
                    }
                },
                PartnerApplicationRequest: {
                    type: "object",
                    required: ["full_name", "email", "jurisdictions", "service_types"],
                    properties: {
                        full_name: { type: "string" },
                        email: { type: "string", format: "email" },
                        firm_name: { type: "string", nullable: true },
                        jurisdictions: { type: "array", items: { type: "string" } },
                        service_types: { type: "array", items: { type: "string" } }
                    }
                }
            }
        },
        tags: [
            { name: "Auth" },
            { name: "Session" },
            { name: "Contracts" },
            { name: "Templates" },
            { name: "Counterparties" },
            { name: "Invoices" },
            { name: "Payments" },
            { name: "Escalations" },
            { name: "Partners" },
            { name: "Notifications" },
            { name: "Company" },
            { name: "Analytics" },
            { name: "Exports" },
            { name: "Audit" },
            { name: "Storage" }
        ]
    },
    apis: ["./src/routes/*.ts"]
});
