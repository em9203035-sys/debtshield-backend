import request from "supertest";
import { app } from "../src/app.js";

describe("Invoices integration", () => {
  it("creates and lists invoices", async () => {
    const email = `invoice.${Date.now()}@example.com`;

    const boot = await request(app).post("/api/auth/bootstrap").send({
      full_name: "Invoice User",
      email,
      company_name: "Invoice Co"
    });

    const token = boot.body.access_token;

    const cp = await request(app)
      .post("/api/counterparties")
      .set("Authorization", `Bearer ${token}`)
      .send({
        legal_name: "Acme Debtor",
        email: "debtor@example.com",
        country: "UK"
      });

    expect(cp.status).toBe(201);

    const invoice = await request(app)
      .post("/api/invoices")
      .set("Authorization", `Bearer ${token}`)
      .send({
        counterparty_id: cp.body.id,
        amount: 2500,
        currency: "USD",
        due_date: new Date(Date.now() + 86400000).toISOString()
      });

    expect(invoice.status).toBe(201);
    expect(invoice.body.protected_transaction_id).toMatch(/^PTX-/);

    const list = await request(app)
      .get("/api/invoices")
      .set("Authorization", `Bearer ${token}`);

    expect(list.status).toBe(200);
    expect(Array.isArray(list.body.items)).toBe(true);
  });
});
