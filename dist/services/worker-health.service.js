import { db } from "../config/db.js";
export async function heartbeatWorker(input) {
    const { data, error } = await db
        .from("worker_heartbeats")
        .upsert({
        worker_name: input.worker_name,
        status: input.status ?? "healthy",
        last_heartbeat_at: new Date().toISOString(),
        metadata: input.metadata ?? {},
        updated_at: new Date().toISOString()
    }, { onConflict: "worker_name" })
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
export async function getWorkerHeartbeat(workerName) {
    const { data, error } = await db
        .from("worker_heartbeats")
        .select("*")
        .eq("worker_name", workerName)
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
export async function listWorkerHeartbeats() {
    const { data, error } = await db
        .from("worker_heartbeats")
        .select("*")
        .order("updated_at", { ascending: false });
    if (error)
        throw new Error(error.message);
    return data ?? [];
}
