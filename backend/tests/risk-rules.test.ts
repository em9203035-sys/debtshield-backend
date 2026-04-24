import { calculateRisk } from "../src/lib/risk-rules.js";

describe("calculateRisk", () => {
  it("returns higher risk for risky inputs", () => {
    const result = calculateRisk({
      hasSignedContract: false,
      priorOverdueCount: 3,
      amount: 20000,
      isCrossBorder: true,
      disputeCount: 2
    });

    expect(result.score).toBeGreaterThan(50);
    expect(["high", "critical"]).toContain(result.band);
  });

  it("returns low risk for safer inputs", () => {
    const result = calculateRisk({
      hasSignedContract: true,
      priorOverdueCount: 0,
      amount: 500,
      isCrossBorder: false,
      disputeCount: 0
    });

    expect(result.score).toBeLessThan(30);
    expect(result.band).toBe("low");
  });
});
