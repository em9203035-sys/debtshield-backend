import { supabaseAdmin } from "../lib/supabase/admin.js";
import { recomputePartnerScore } from "./partner-ranking.service.js";

export async function listPartnerAssignments(input: {
  partner_email?: string;
  status?: string;
  page?: number;
  page_size?: number;
}) {
  let query = supabaseAdmin
    .from("assignments")
    .select("*")
    .order("created_at", { ascending: false });

  if (input.status) {
    query = query.eq("status", input.status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to list partner assignments: ${error.message}`);
  }

  return data ?? [];
}

export async function acceptAssignment(input: { assignment_id: string; partner_id: string }) {
  const { data, error } = await supabaseAdmin
    .from("assignments")
    .update({ status: "accepted", partner_id: input.partner_id })
    .eq("id", input.assignment_id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to accept assignment: ${error.message}`);
  }

  await recomputePartnerScore(input.partner_id);
  return data;
}

export async function completeAssignment(input: { assignment_id: string; partner_id: string }) {
  const { data, error } = await supabaseAdmin
    .from("assignments")
    .update({ status: "completed", partner_id: input.partner_id })
    .eq("id", input.assignment_id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to complete assignment: ${error.message}`);
  }

  await recomputePartnerScore(input.partner_id);
  return data;
}
