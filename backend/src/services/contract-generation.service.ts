import { db } from "../config/db.js";
import { renderTemplate } from "./templates.service.js";
import { createAuditLog } from "./audit.service.js";
import { htmlToPdfBuffer, uploadPdfToStorage } from "./pdf.service.js";

function contractHtmlLayout(title: string, bodyHtml: string) {
  return `
    <!doctype html>
    <html>
      <head>
        <meta charSet="utf-8" />
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #111; line-height: 1.6; }
          h1 { font-size: 24px; margin-bottom: 24px; }
          .content { font-size: 14px; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="content">${bodyHtml}</div>
      </body>
    </html>
  `;
}

export async function generateContractFromTemplate(input: {
  company_id: string;
  template_id: string;
  title: string;
  counterparty_id?: string | null;
  jurisdiction?: string | null;
  variables: Record<string, string>;
  actor_user_id?: string | null;
  actor_role?: string | null;
}) {
  const { data: template, error: templateError } = await db
    .from("contract_templates")
    .select("*")
    .eq("id", input.template_id)
    .single();

  if (templateError) throw new Error(templateError.message);

  const renderedBody = renderTemplate(template.template_body, input.variables);
  const html = contractHtmlLayout(input.title, renderedBody);
  const pdfBuffer = await htmlToPdfBuffer(html);
  const filePath = await uploadPdfToStorage({
    company_id: input.company_id,
    file_name: input.title.replace(/[^a-zA-Z0-9._-]/g, "_"),
    pdfBuffer
  });

  const { data: contract, error: contractError } = await db
    .from("contracts")
    .insert({
      company_id: input.company_id,
      counterparty_id: input.counterparty_id ?? null,
      title: input.title,
      jurisdiction: input.jurisdiction ?? template.jurisdiction ?? null,
      file_url: filePath,
      protected_flag: true,
      status: "draft"
    })
    .select()
    .single();

  if (contractError) throw new Error(contractError.message);

  await createAuditLog({
    actor_user_id: input.actor_user_id ?? null,
    actor_role: input.actor_role ?? null,
    entity_type: "contract",
    entity_id: contract.id,
    action: "contract_generated_from_template_pdf",
    metadata: {
      template_id: input.template_id,
      file_path: filePath
    }
  });

  return {
    contract,
    file_path: filePath
  };
}
