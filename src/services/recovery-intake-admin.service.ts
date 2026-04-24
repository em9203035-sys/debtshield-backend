import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function listRecoveryIntakes(input?: {
  status?: string;
}) {
  let query = supabaseAdmin
    .from("recovery_intakes")
    .select("*")
    .order("created_at", { ascending: false });

  if (input?.status) {
    query = query.eq("status", input.status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to list recovery intakes: ${error.message}`);
  }

  return data ?? [];
}

export async function updateRecoveryIntakeStatus(id: string, status: string) {
  const { data, error } = await supabaseAdmin
    .from("recovery_intakes")
    .update({
      status,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to update recovery intake status: ${error.message}`);
  }

  return data;
}
