import crypto from "crypto";

export async function generateContractFromTemplate(input: {
  template_id?: string;
  template_name?: string;
  company_id?: string | null;
  title?: string | null;
  counterparty_id?: string | null;
  jurisdiction?: string | null;
  actor_user_id?: string | null;
  actor_role?: string | null;
  variables?: Record<string, unknown>;
}) {
  return {
    id: crypto.randomUUID?.() ?? `contract_${Date.now()}`,
    template_id: input.template_id ?? null,
    template_name: input.template_name ?? "Generated Contract",
    company_id: input.company_id ?? null,
    counterparty_id: input.counterparty_id ?? null,
    jurisdiction: input.jurisdiction ?? null,
    actor_user_id: input.actor_user_id ?? null,
    actor_role: input.actor_role ?? null,
    title: input.title ?? input.template_name ?? "Generated Contract",
    variables: input.variables ?? {},
    pdf_url: null,
    html: "<html><body><h1>Generated Contract</h1></body></html>"
  };
}
