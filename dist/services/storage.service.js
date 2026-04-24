import { db } from "../config/db.js";
const CONTRACTS_BUCKET = "contracts";
export async function createSignedUploadUrl(input) {
    const { data, error } = await db.storage
        .from(CONTRACTS_BUCKET)
        .createSignedUploadUrl(input.filePath);
    if (error)
        throw new Error(error.message);
    return data;
}
export async function createSignedReadUrl(input) {
    const { data, error } = await db.storage
        .from(CONTRACTS_BUCKET)
        .createSignedUrl(input.filePath, input.expiresIn ?? 3600);
    if (error)
        throw new Error(error.message);
    return data;
}
