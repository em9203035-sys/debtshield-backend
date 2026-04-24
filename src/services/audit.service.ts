import { db } from "../config/db.js";

export async function createAuditLog(input: {
  actor_user_id?: string | null;
  actor_role?: string | null;
  entity_type: string;
  entity_id: string;
  action: string;
  metadata?: Record<string, unknown> | null;
}) {
  const { data, error } = await db
    .from("audit_logs")
    .insert({
      actor_user_id: input.actor_user_id ?? null,
      actor_role: input.actor_role ?? null,
      entity_type: input.entity_type,
      entity_id: input.entity_id,
      action: input.action,
      metadata: input.metadata ?? null
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listAuditLogs(input: {
  entity_type?: string;
  entity_id?: string;
  page?: number;
  page_size?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.page_size ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = db
    .from("audit_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (input.entity_type) {
    query = query.eq("entity_type", input.entity_type);
  }

  if (input.entity_id) {
    query = query.eq("entity_id", input.entity_id);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    items: data ?? [],
    total: count ?? 0,
    page,
    page_size: pageSize
  };
}
