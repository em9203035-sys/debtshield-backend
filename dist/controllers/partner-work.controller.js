import { listPartnerAssignments, acceptAssignment, completeAssignment } from "../services/partner-work.service.js";
export async function getMyAssignments(req, res) {
    const data = await listPartnerAssignments({
        partner_email: req.auth?.email,
        status: req.query.status
    });
    res.status(200).json({ success: true, data });
}
export async function patchMyAssignment(req, res) {
    const { assignment_id, status, partner_id } = req.body;
    const data = status === "completed"
        ? await completeAssignment({ assignment_id, partner_id })
        : await acceptAssignment({ assignment_id, partner_id });
    res.status(200).json({ success: true, data });
}
