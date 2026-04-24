import { PartnerApplicationInput } from "../validation/partner-application.validation.js";
import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function createPartnerApplication(input: PartnerApplicationInput) {
  const payload = {
    ...input,
    approval_status: "pending"
  };

  const { data, error } = await supabaseAdmin
    .from("partner_applications")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create partner application: ${error.message}`);
  }

  return data;
}
