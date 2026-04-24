import { db } from "../config/db.js";
import { createNotification } from "./notifications.service.js";
export async function applyPartner(input) {
    const { data: partner, error } = await db
        .from("partners")
        .insert({
        full_name: input.full_name,
        email: input.email,
        firm_name: input.firm_name ?? null,
        jurisdictions: input.jurisdictions,
        service_types: input.service_types,
        jurisdictions_text: input.jurisdictions.join(", "),
        service_types_text: input.service_types.join(", "),
        approval_status: "pending"
    })
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    const userId = crypto.randomUUID();
    const { error: userError } = await db
        .from("users")
        .insert({
        id: userId,
        company_id: null,
        full_name: input.full_name,
        email: input.email,
        role: "partner"
    });
    if (userError)
        throw new Error(userError.message);
    return partner;
}
export async function listPartners(status) {
    let query = db.from("partners").select("*").order("created_at", { ascending: false });
    if (status) {
        query = query.eq("approval_status", status);
    }
    const { data, error } = await query;
    if (error)
        throw new Error(error.message);
    return data;
}
export async function approvePartner(partnerId) {
    const { data: partner, error } = await db
        .from("partners")
        .update({ approval_status: "approved" })
        .eq("id", partnerId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    const { data: user, error: userError } = await db
        .from("users")
        .select("*")
        .eq("email", partner.email)
        .single();
    if (!userError && user) {
        await createNotification({
            user_id: user.id,
            type: "partner_approved",
            title: "Partner application approved",
            body: "You have been approved and can begin receiving assignments."
        });
    }
    return partner;
}
export async function rejectPartner(partnerId) {
    const { data: partner, error } = await db
        .from("partners")
        .update({ approval_status: "rejected" })
        .eq("id", partnerId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return partner;
}
export async function findApprovedPartnerByJurisdiction(jurisdiction) {
    const { data, error } = await db
        .from("partners")
        .select("*")
        .eq("approval_status", "approved")
        .contains("jurisdictions", [jurisdiction]);
    if (error)
        throw new Error(error.message);
    return (data ?? [])[0] ?? null;
}
