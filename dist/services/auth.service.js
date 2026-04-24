import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabaseAdmin } from "../lib/supabase/admin.js";
import { env } from "../config/env.js";
export async function hashPassword(password) {
    return bcrypt.hash(password, 10);
}
export async function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}
export function signAccessToken(payload) {
    return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: "1h" });
}
export function signRefreshToken(payload) {
    return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: "7d" });
}
export async function findUserByEmail(email) {
    const { data, error } = await supabaseAdmin
        .from("users")
        .select("id, email, full_name, role, password_hash")
        .eq("email", email)
        .maybeSingle();
    if (error) {
        throw new Error(`Failed to find user by email: ${error.message}`);
    }
    return data ?? null;
}
export async function createUser(input) {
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
export async function loginUser(email, password) {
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
