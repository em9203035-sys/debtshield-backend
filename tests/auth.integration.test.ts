import request from "supertest";
import { app } from "../src/app.js";

describe("Auth integration", () => {
  it("bootstraps a company and user", async () => {
    const payload = {
      full_name: "Jane Founder",
      email: `jane.${Date.now()}@example.com`,
      company_name: "Nova Ledger",
      country: "Kenya",
      industry: "LegalTech"
    };

    const response = await request(app)
      .post("/api/auth/bootstrap")
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(payload.email);
    expect(response.body.company.name).toBe(payload.company_name);
    expect(response.body.access_token).toBeDefined();
    expect(response.body.refresh_token).toBeDefined();
  });
});
