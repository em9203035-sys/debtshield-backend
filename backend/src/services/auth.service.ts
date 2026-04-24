import { db } from "../config/db.js";
import { generateToken, sha256 } from "../lib/hash.js";
import { createSessionPair } from "./session.service.js";

export async function bootstrapUserCompany(input: {
  full_name: string;
  email: string;
  company_name: string;
  country?: string | null;
  industry?: string | null;
  role?: "client" | "admin";
}) {
  const role = input.role ?? "client";

  const { data: company, error: companyError } = await db
    .from("companies")
    .insert({
      name: input.company_name,
      country: input.country ?? null,
      industry: input.industry ?? null
    })
    .select()
    .single();

  if (companyError) throw new Error(companyError.message);

  const userId = crypto.randomUUID();

  const { data: user, error: userError } = await db
    .from("users")
    .insert({
      id: userId,
      company_id: company.id,
      full_name: input.full_name,
      email: input.email,
      role
    })
    .select()
    .single();

  if (userError) throw new Error(userError.message);

  const rawToken = generateToken();
  const tokenHash = sha256(rawToken);

  const { error: sessionError } = await db
    .from("user_sessions")
    .insert({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString()
    });

  if (sessionError) throw new Error(sessionError.message);

  return {
    user,
    company,
    token: 
  };
}

export async function loginWithEmail(email: string) {
  const { data: user, error } = await db
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (error) throw new Error("Invalid login");

  const rawToken = generateToken();
  const tokenHash = sha256(rawToken);
  const tokens = await createSessionPair(user.id);

  const { error: sessionError } = await db
    .from("user_sessions")
    .insert({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString()
    });

  if (sessionError) throw new Error(sessionError.message);

  return {
    user,
    token: 
  };
}

export async function getSessionUser(rawToken: string) {
  const tokenHash = sha256(rawToken);

  const { data: session, error: sessionError } = await db
    .from("user_sessions")
    .select("*")
    .eq("token_hash", tokenHash)
    .single();

  if (sessionError || !session) {
    throw new Error("Unauthorized");
  }

  if (new Date(session.expires_at).getTime() < Date.now()) {
    throw new Error("Session expired");
  }

  const { data: user, error: userError } = await db
    .from("users")
    .select("*")
    .eq("id", session.user_id)
    .single();

  if (userError || !user) {
    throw new Error("Unauthorized");
  }

  return user;

await db.from("company_members").insert({
  company_id: company.id,
  user_id: user.id,
  role: role === "admin" ? "owner" : "member"
});
}
