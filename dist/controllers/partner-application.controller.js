import { partnerApplicationSchema } from "../validation/partner-application.validation.js";
import { createPartnerApplication } from "../services/partner-application.service.js";
export async function postPartnerApplication(req, res) {
    const parsed = partnerApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid partner application payload",
            details: parsed.error.flatten()
        });
    }
    if (!parsed.data.accepted_terms) {
        return res.status(400).json({
            success: false,
            error: "Partner must accept onboarding terms before submission"
        });
    }
    const created = await createPartnerApplication(parsed.data);
    return res.status(201).json({
        success: true,
        data: created
    });
}
