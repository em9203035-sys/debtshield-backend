import { db } from "../config/db.js";

export async function getIdempotentResponse(key: string, route: string, requestHash: string) {
  const { data, error } = await db
    .from("idempotency_keys")
    .select("*")
    .eq("key", key)
    .eq("route", route)
    .single();

  if (error) return null;

  if (data.request_hash !== requestHash) {
    throw new Error("Idempotency key reused with different payload");
  }

  if (data.response_body && data.response_status) {
    return {
      status: data.response_status,
      body: data.response_body
    };
  }

  return null;
}

export async function saveIdempotentResponse(input: {
  key: string;
  route: string;
  requestHash: string;
  responseStatus: number;
  responseBody: unknown;
}) {
  const { error } = await db.from("idempotency_keys").upsert(
    {
      key: input.key,
      route: input.route,
      request_hash: input.requestHash,
      response_status: input.responseStatus,
      response_body: input.responseBody
    },
    { onConflict: "key" }
  );

  if (error) throw new Error(error.message);
}
