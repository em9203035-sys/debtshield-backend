import { z } from "zod";
import { createCheckoutSession } from "../services/payments.service.js";
export async function postCheckoutSession(req, res) {
    const body = z.object({
        invoice_id: z.string().uuid()
    }).parse(req.body);
    const session = await createCheckoutSession(body);
    res.status(201).json(session);
}
