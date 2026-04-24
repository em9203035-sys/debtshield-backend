import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function listAdminNotes(input: {
  owner_type: "recovery_intake" | "partner_application";
  owner_id: string;
}) {
  const { data, error } = await supabaseAdmin
    .from("admin_notes")
    .select("*")
    .eq("owner_type", input.owner_type)
    .eq("owner_id", input.owner_id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list admin notes: ${error.message}`);
  }

  return data ?? [];
}

export async function createAdminNote(input: {
  owner_type: "recovery_intake" | "partner_application";
  owner_id: string;
  note: string;
  author_user_id?: string | null;
  author_email?: string | null;
}) {
  const { data, error } = await supabaseAdmin
    .from("admin_notes")
    .insert({
      owner_type: input.owner_type,
      owner_id: input.owner_id,
      note: input.note,
      author_user_id: input.author_user_id ?? null,
      author_email: input.author_email ?? null
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create admin note: ${error.message}`);
  }

  return data;
}
