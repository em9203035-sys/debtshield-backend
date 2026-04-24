import { db } from "../config/db.js";
import { generateSigningToken, hashSigningToken } from "../lib/signing-token.js";
import { sendEmail } from "./email.service.js";
import { baseEmailLayout } from "../emails/layout.js";
import { createAuditLog } from "./audit.service.js";
export async function createSignatureRequest(input) {
    const rawToken = generateSigningToken();
    const tokenHash = hashSigningToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data: request, error } = await db
        .from("signature_requests")
        .insert({
        contract_id: input.contract_id,
        signer_name: input.signer_name,
        signer_email: input.signer_email,
        signer_role: input.signer_role ?? null,
        signing_token_hash: tokenHash,
        status: "sent",
        expires_at: expiresAt
    })
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    const signingUrl = `${process.env.APP_BASE_URL}/sign/${rawToken}`;
    const html = baseEmailLayout({
        eyebrow: "E-Signature Request",
        title: "Please Review and Sign",
        bodyHtml: `
      <p>Hello ${input.signer_name},</p>
      <p>You have been requested to review and sign a protected contract.</p>
      <p>This signing link expires on ${new Date(expiresAt).toUTCString()}.</p>
    `,
        ctaLabel: "Review & Sign",
        ctaUrl: signingUrl
    });
    await sendEmail({
        to: input.signer_email,
        subject: "Signature request",
        html
    });
    await createAuditLog({
        actor_user_id: input.actor_user_id ?? null,
        actor_role: input.actor_role ?? null,
        entity_type: "signature_request",
        entity_id: request.id,
        action: "signature_request_created",
        metadata: {
            contract_id: input.contract_id,
            signer_email: input.signer_email
        }
    });
    return {
        request,
        signing_url: signingUrl
    };
}
export async function getSigningRequestByToken(rawToken) {
    const tokenHash = hashSigningToken(rawToken);
    const { data, error } = await db
        .from("signature_requests")
        .select(`
      *,
      contracts!inner(*)
    `)
        .eq("signing_token_hash", tokenHash)
        .single();
    if (error)
        throw new Error("Invalid signing token");
    if (new Date(data.expires_at).getTime() < Date.now()) {
        throw new Error("Signing link expired");
    }
    return data;
}
export async function signContractByToken(input) {
    const tokenHash = hashSigningToken(input.rawToken);
    const { data: request, error } = await db
        .from("signature_requests")
        .update({
        status: "signed",
        signed_at: new Date().toISOString(),
        ip_address: input.ip_address ?? null,
        user_agent: input.user_agent ?? null
    })
        .eq("signing_token_hash", tokenHash)
        .select(`
      *,
      contracts!inner(*)
    `)
        .single();
    if (error)
        throw new Error(error.message);
    await db
        .from("contracts")
        .update({ status: "active" })
        .eq("id", request.contract_id);
    await createAuditLog({
        entity_type: "signature_request",
        entity_id: request.id,
        action: "contract_signed",
        metadata: {
            contract_id: request.contract_id,
            signer_email: request.signer_email,
            signed_at: request.signed_at
        }
    });
    return request;
}
