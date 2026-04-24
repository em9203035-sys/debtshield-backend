import { db } from "../config/db.js";
import { createAuditLog } from "./audit.service.js";

export async function getMyCompany(companyId: string) {
  const { data, error } = await db
    .from("companies")
    .select("*")
    .eq("id", companyId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateMyCompany(input: {
  company_id: string;
  name?: string;
  country?: string | null;
  industry?: string | null;
  actor_user_id?: string | null;
  actor_role?: string | null;
}) {
  const updateData: Record<string, unknown> = {};

  if (typeof input.name !== "undefined") updateData.name = input.name;
  if (typeof input.country !== "undefined") updateData.country = input.country;
  if (typeof input.industry !== "undefined") updateData.industry = input.industry;

  const { data, error } = await db
    .from("companies")
    .update(updateData)
    .eq("id", input.company_id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  await createAuditLog({
    actor_user_id: input.actor_user_id ?? null,
    actor_role: input.actor_role ?? null,
    entity_type: "company",
    entity_id: data.id,
    action: "company_updated",
    metadata: updateData
  });

  return data;
}

export async function listCompanyMembers(companyId: string) {
  const { data, error } = await db
    .from("company_members")
    .select(`
      *,
      users!inner(id, full_name, email, role)
    `)
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function inviteCompanyMember(input: {
  company_id: string;
  full_name: string;
  email: string;
  member_role: "owner" | "admin" | "member";
  actor_user_id?: string | null;
  actor_role?: string | null;
}) {
  const userId = crypto.randomUUID();

  const { data: user, error: userError } = await db
    .from("users")
    .insert({
      id: userId,
      company_id: input.company_id,
      full_name: input.full_name,
      email: input.email,
      role: "client"
    })
    .select()
    .single();

  if (userError) throw new Error(userError.message);

  const { data: membership, error: membershipError } = await db
    .from("company_members")
    .insert({
      company_id: input.company_id,
      user_id: user.id,
      role: input.member_role
    })
    .select()
    .single();

  if (membershipError) throw new Error(membershipError.message);

  await createAuditLog({
    actor_user_id: input.actor_user_id ?? null,
    actor_role: input.actor_role ?? null,
    entity_type: "company_member",
    entity_id: membership.id,
    action: "company_member_invited",
    metadata: {
      email: input.email,
      member_role: input.member_role
    }
  });

  return { user, membership };
}
