import request from "supertest";
import { app } from "../../src/app.js";

export async function bootstrapFixture(input?: {
  full_name?: string;
  email?: string;
  company_name?: string;
  role?: "client" | "admin";
}) {
  const payload = {
    full_name: input?.full_name ?? "Fixture User",
    email: input?.email ?? `fixture.${Date.now()}@example.com`,
    company_name: input?.company_name ?? "Fixture Co",
    role: input?.role
  };

  const response = await request(app).post("/api/auth/bootstrap").send(payload);
  return response.body;
}

export async function createCounterpartyFixture(token: string, input?: {
  legal_name?: string;
  email?: string;
  country?: string;
}) {
  const response = await request(app)
    .post("/api/counterparties")
    .set("Authorization", `Bearer ${token}`)
    .send({
      legal_name: input?.legal_name ?? "Fixture Debtor",
      email: input?.email ?? "debtor@example.com",
      country: input?.country ?? "UK"
    });

  return response.body;
}
