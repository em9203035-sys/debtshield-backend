import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function listPartnerApplications(input?: {
  approval_status?: string;
}) {
  let query = supabaseAdmin
    .from("partner_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (input?.approval_status) {
    query = query.eq("approval_status", input.approval_status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to list partner applications: ${error.message}`);
  }

  return data ?? [];
}

export async function updatePartnerApplicationStatus(
  id: string,
  approval_status: string
) {
  const { data, error } = await supabaseAdmin
    .from("partner_applications")
    .update({
      approval_status,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to update partner application status: ${error.message}`);
  }

  return data;
}
