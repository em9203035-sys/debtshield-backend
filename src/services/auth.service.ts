import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabaseAdmin } from "../lib/supabase/admin.js";
import { env } from "../config/env.js";

type AuthUser = {
  id: string;
  email: string;
  full_name?: string | null;
  role: string;
  password_hash: string;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function signAccessToken(payload: { sub: string; email: string; role: string }) {
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: "1h" });
}

export function signRefreshToken(payload: { sub: string; email: string; role: string }) {
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: "7d" });
}

export async function findUserByEmail(email: string): Promise<AuthUser | null> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("id, email, full_name, role, password_hash")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to find user by email: ${error.message}`);
  }

  return (data as AuthUser | null) ?? null;
}

export async function createUser(input: {
  email: string;
  full_name?: string;
  password: string;
  role?: string;
}) {
  const password_hash = await hashPassword(input.password);

  const { data, error } = await supabaseAdmin
    .from("users")
    .insert({
      email: input.email,
      full_name: input.full_name ?? null,
      role: input.role ?? "client",
      password_hash
    })
    .select("id, email, full_name, role")
    .single();

  if (error) {
    throw new Error(`Failed to create user: ${error.message}`);
  }

  return data;
}

export async function loginUser(email: string, password: string) {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const ok = await verifyPassword(password, user.password_hash);

  if (!ok) {
    throw new Error("Invalid email or password");
  }

  const access_token = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role
  });

  const refresh_token = signRefreshToken({
    sub: user.id,
    email: user.email,
    role: user.role
  });

  return {
    access_token,
    refresh_token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name ?? null,
      role: user.role
    }
  };
}
