import { db } from "../config/db.js";
export async function listFailedJobs(input) {
    const page = input.page ?? 1;
    const pageSize = input.page_size ?? 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    let query = db
        .from("failed_jobs")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);
    if (input.status) {
        query = query.eq("status", input.status);
    }
    if (input.job_type) {
        query = query.eq("job_type", input.job_type);
    }
    const { data, error, count } = await query;
    if (error)
        throw new Error(error.message);
    return {
        items: data ?? [],
        total: count ?? 0,
        page,
        page_size: pageSize
    };
}
export async function retryFailedJob(jobId) {
    const { data, error } = await db
        .from("failed_jobs")
        .update({
        status: "pending",
        next_retry_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    })
        .eq("id", jobId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
export async function deadLetterJob(jobId) {
    const { data, error } = await db
        .from("failed_jobs")
        .update({
        status: "dead",
        updated_at: new Date().toISOString()
    })
        .eq("id", jobId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
