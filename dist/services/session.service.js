import { db } from "../config/db.js";
import { generateToken, sha256 } from "../lib/hash.js";
const ACCESS_TOKEN_DAYS = 7;
const REFRESH_TOKEN_DAYS = 30;
export async function createSessionPair(userId) {
    const accessToken = generateToken();
    const refreshToken = generateToken();
    const accessHash = sha256(accessToken);
    const refreshHash = sha256(refreshToken);
    const accessExpiresAt = new Date(Date.now() + ACCESS_TOKEN_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const { error: accessError } = await db.from("user_sessions").insert({
        user_id: userId,
        token_hash: accessHash,
        expires_at: accessExpiresAt
    });
    if (accessError)
        throw new Error(accessError.message);
    const { error: refreshError } = await db.from("refresh_tokens").insert({
        user_id: userId,
        token_hash: refreshHash,
        expires_at: refreshExpiresAt
    });
    if (refreshError)
        throw new Error(refreshError.message);
    return {
        access_token: accessToken,
        refresh_token: refreshToken,
        access_expires_at: accessExpiresAt,
        refresh_expires_at: refreshExpiresAt
    };
}
export async function rotateRefreshToken(rawRefreshToken) {
    const refreshHash = sha256(rawRefreshToken);
    const { data: tokenRow, error } = await db
        .from("refresh_tokens")
        .select("*")
        .eq("token_hash", refreshHash)
        .is("revoked_at", null)
        .single();
    if (error || !tokenRow)
        throw new Error("Invalid refresh token");
    if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
        throw new Error("Refresh token expired");
    }
    await db
        .from("refresh_tokens")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", tokenRow.id);
    return createSessionPair(tokenRow.user_id);
}
export async function logoutSession(input) {
    if (input.access_token) {
        const accessHash = sha256(input.access_token);
        await db.from("user_sessions").delete().eq("token_hash", accessHash);
    }
    if (input.refresh_token) {
        const refreshHash = sha256(input.refresh_token);
        await db
            .from("refresh_tokens")
            .update({ revoked_at: new Date().toISOString() })
            .eq("token_hash", refreshHash);
    }
    return { ok: true };
}
