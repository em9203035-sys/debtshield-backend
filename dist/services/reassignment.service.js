import { supabaseAdmin } from "../lib/supabase/admin.js";
async function findBestPartnerByJurisdiction(jurisdiction, excludedPartnerIds = []) {
    let query = supabaseAdmin
        .from("partners")
        .select("*")
        .eq("approval_status", "approved");
    if (jurisdiction) {
        query = query.ilike("jurisdictions", `%${jurisdiction}%`);
    }
    const { data, error } = await query;
    if (error) {
        throw new Error(`Failed to find partner candidates: ${error.message}`);
    }
    const candidates = (data ?? []).filter((partner) => !excludedPartnerIds.includes(partner.id));
    return candidates[0] ?? null;
}
export async function reassignAssignmentOnSlaBreach(input) {
    const { data: assignment, error: assignmentError } = await supabaseAdmin
        .from("assignments")
        .select("*")
        .eq("id", input.assignment_id)
        .single();
    if (assignmentError || !assignment) {
        throw new Error(`Failed to load assignment for reassignment: ${assignmentError?.message || "not found"}`);
    }
    const candidate = await findBestPartnerByJurisdiction(assignment.jurisdiction, assignment.partner_id ? [assignment.partner_id] : []);
    if (!candidate) {
        return {
            reassigned: false,
            reason: "No eligible replacement partner found"
        };
    }
    const { data: updated, error: updateError } = await supabaseAdmin
        .from("assignments")
        .update({
        partner_id: candidate.id,
        status: "reassigned"
    })
        .eq("id", assignment.id)
        .select("*")
        .single();
    if (updateError) {
        throw new Error(`Failed to reassign assignment: ${updateError.message}`);
    }
    return {
        reassigned: true,
        assignment: updated,
        new_partner: candidate
    };
}
