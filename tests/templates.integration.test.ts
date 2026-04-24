import request from "supertest";
import { app } from "../src/app.js";

describe("Templates integration", () => {
  it("creates and renders template", async () => {
    const email = `template.${Date.now()}@example.com`;

    const boot = await request(app).post("/api/auth/bootstrap").send({
      full_name: "Template Admin",
      email,
      company_name: "Template Co",
      role: "admin"
    });

    const token = boot.body.access_token;

    const create = await request(app)
      .post("/api/templates")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Basic Services Agreement",
        jurisdiction: "UK",
        template_body: "<h1>{{client_name}}</h1><p>{{service_scope}}</p>"
      });

    expect(create.status).toBe(201);

    const render = await request(app)
      .post("/api/templates/render")
      .set("Authorization", `Bearer ${token}`)
      .send({
        template_body: "<h1>{{client_name}}</h1>",
        variables: {
          client_name: "Acme Ltd"
        }
      });

    expect(render.status).toBe(200);
    expect(render.body.rendered).toContain("Acme Ltd");
  });
});
