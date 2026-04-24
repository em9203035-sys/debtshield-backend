import request from "supertest";
import { app } from "../src/app.js";

describe("Session integration", () => {
  it("refreshes and logs out", async () => {
    const email = `refresh.${Date.now()}@example.com`;

    const boot = await request(app).post("/api/auth/bootstrap").send({
      full_name: "Refresh User",
      email,
      company_name: "Refresh Co"
    });

    const refreshToken = boot.body.refresh_token;
    const accessToken = boot.body.access_token;

    const refreshed = await request(app)
      .post("/api/session/refresh")
      .send({ refresh_token: refreshToken });

    expect(refreshed.status).toBe(200);
    expect(refreshed.body.access_token).toBeDefined();

    const logout = await request(app)
      .post("/api/session/logout")
      .send({
        access_token: accessToken,
        refresh_token: refreshToken
      });

    expect(logout.status).toBe(200);
    expect(logout.body.ok).toBe(true);
  });
});
