import { db } from "../config/db.js";

const CONTRACTS_BUCKET = "contracts";

export async function createSignedUploadUrl(input: {
  filePath: string;
}) {
  const { data, error } = await db.storage
    .from(CONTRACTS_BUCKET)
    .createSignedUploadUrl(input.filePath);

  if (error) throw new Error(error.message);
  return data;
}

export async function createSignedReadUrl(input: {
  filePath: string;
  expiresIn?: number;
}) {
  const { data, error } = await db.storage
    .from(CONTRACTS_BUCKET)
    .createSignedUrl(input.filePath, input.expiresIn ?? 3600);

  if (error) throw new Error(error.message);
  return data;
}
