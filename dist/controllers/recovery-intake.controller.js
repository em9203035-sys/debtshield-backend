import { recoveryIntakeSchema } from "../validation/recovery-intake.validation.js";
import { createRecoveryIntake } from "../services/recovery-intake.service.js";
export async function postRecoveryIntake(req, res) {
    const parsed = recoveryIntakeSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid recovery intake payload",
            details: parsed.error.flatten()
        });
    }
    if (!parsed.data.accepted_success_fee) {
        return res.status(400).json({
            success: false,
            error: "Client must accept the 15% success fee before submission"
        });
    }
    const created = await createRecoveryIntake(parsed.data);
    return res.status(201).json({
        success: true,
        data: created
    });
}
