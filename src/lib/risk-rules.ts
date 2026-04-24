export type RiskInput = {
  hasSignedContract: boolean;
  priorOverdueCount: number;
  amount: number;
  isCrossBorder: boolean;
  disputeCount: number;
};

export type RiskResult = {
  score: number;
  band: "low" | "moderate" | "high" | "critical";
  rationale: string[];
};

export function calculateRisk(input: RiskInput): RiskResult {
  let score = 0;
  const rationale: string[] = [];

  if (!input.hasSignedContract) {
    score += 30;
    rationale.push("No signed contract");
  }

  if (input.priorOverdueCount > 0) {
    const add = Math.min(input.priorOverdueCount * 10, 30);
    score += add;
    rationale.push(`Prior overdue history: +${add}`);
  }

  if (input.amount >= 10000) {
    score += 15;
    rationale.push("High-value transaction");
  }

  if (input.isCrossBorder) {
    score += 15;
    rationale.push("Cross-border transaction");
  }

  if (input.disputeCount > 0) {
    const add = Math.min(input.disputeCount * 10, 20);
    score += add;
    rationale.push(`Prior dispute history: +${add}`);
  }

  const capped = Math.min(score, 100);

  let band: RiskResult["band"] = "low";
  if (capped >= 80) band = "critical";
  else if (capped >= 60) band = "high";
  else if (capped >= 30) band = "moderate";

  return {
    score: capped,
    band,
    rationale
  };
}
