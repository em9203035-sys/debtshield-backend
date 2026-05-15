export type CaseComplexity = "standard" | "complex";

export function getSuccessFeePercent(complexity?: string | null) {
  return complexity === "complex" ? 30 : 25;
}

export function calculateRecoverySplit(input: {
  recoveredAmount: number;
  caseComplexity?: string | null;
  successFeePercent?: number | null;
}) {
  const recovered = roundMoney(input.recoveredAmount);
  const successFeePercent =
    input.successFeePercent && input.successFeePercent >= 25
      ? input.successFeePercent
      : getSuccessFeePercent(input.caseComplexity);

  const partnerPercent = successFeePercent >= 30 ? 15 : 10;
  const debtshieldPercent = successFeePercent - partnerPercent;
  const clientPercent = 100 - successFeePercent;

  return {
    recovered_amount: recovered,
    success_fee_percent: successFeePercent,
    client_payout: roundMoney(recovered * (clientPercent / 100)),
    partner_payout: roundMoney(recovered * (partnerPercent / 100)),
    debtshield_net: roundMoney(recovered * (debtshieldPercent / 100)),
    client_percent: clientPercent,
    partner_percent: partnerPercent,
    debtshield_percent: debtshieldPercent
  };
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}
