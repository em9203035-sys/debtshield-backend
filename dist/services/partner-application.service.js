import { supabaseAdmin } from "../lib/supabase/admin.js";
export async function createPartnerApplication(input) {
    const payload = {
        ...input,
        approval_status: "pending"
    };
    const { data, error } = await supabaseAdmin
        .from("partner_applications")
        .insert(payload)
        .select("*")
        .single();
    if (error) {
        throw new Error(`Failed to create partner application: ${error.message}`);
    }
    return data;
}
