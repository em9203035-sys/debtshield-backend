import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function listAssignments() {
  const { data, error } = await supabaseAdmin
    .from("assignments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list assignments: ${error.message}`);
  }

  return data ?? [];
}

export async function createAssignment(input: {
  escalation_id: string;
  partner_id: string | null;
  jurisdiction?: string | null;
  status?: string;
}) {
  const payload = {
    escalation_id: input.escalation_id,
    partner_id: input.partner_id,
    jurisdiction: input.jurisdiction ?? null,
    status: input.status ?? "pending"
  };

  const { data, error } = await supabaseAdmin
    .from("assignments")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create assignment: ${error.message}`);
  }

  return data;
}

export async function updateAssignmentStatus(
  assignmentId: string,
  status: string
) {
  const { data, error } = await supabaseAdmin
    .from("assignments")
    .update({ status })
    .eq("id", assignmentId)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to update assignment status: ${error.message}`);
  }

  return data;
}
