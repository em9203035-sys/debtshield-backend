import { db } from "../config/db.js";
export async function acquireCronLock(input) {
    const now = new Date();
    const lockedUntil = new Date(now.getTime() + input.ttl_seconds * 1000).toISOString();
    const { data: existing, error: existingError } = await db
        .from("cron_locks")
        .select("*")
        .eq("job_name", input.job_name)
        .maybeSingle();
    if (existingError)
        throw new Error(existingError.message);
    if (!existing) {
        const { error: insertError } = await db
            .from("cron_locks")
            .insert({
            job_name: input.job_name,
            locked_until: lockedUntil,
            locked_by: input.worker_id
        });
        if (insertError)
            throw new Error(insertError.message);
        return true;
    }
    if (new Date(existing.locked_until).getTime() > now.getTime()) {
        return false;
    }
    const { error: updateError } = await db
        .from("cron_locks")
        .update({
        locked_until: lockedUntil,
        locked_by: input.worker_id,
        updated_at: new Date().toISOString()
    })
        .eq("job_name", input.job_name);
    if (updateError)
        throw new Error(updateError.message);
    return true;
}
export async function releaseCronLock(jobName, workerId) {
    const { error } = await db
        .from("cron_locks")
        .update({
        locked_until: new Date(0).toISOString(),
        locked_by: workerId,
        updated_at: new Date().toISOString()
    })
        .eq("job_name", jobName);
    if (error)
        throw new Error(error.message);
}
