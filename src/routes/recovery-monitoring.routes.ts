import { Router } from "express";
import { z } from "zod";
import { requireSupabaseAuth, requireAdmin } from "../middleware/supabase-auth.js";
import { supabaseAdmin } from "../lib/supabase/admin.js";

const router = Router();

router.use(requireSupabaseAuth, requireAdmin);

const monitoringSchema = z.object({
  invoice_reference: z.string().optional().nullable(),
  payment_cycle_date: z.string().optional().nullable(),
  payment_status: z
    .enum(["pending", "processing", "payment_confirmed", "delayed", "escalated", "recovery_review", "legal_escalation", "resolved"])
    .optional(),
  escalation_level: z
    .enum(["monitoring", "processing", "delayed", "escalated", "recovery_review", "legal_escalation", "resolved"])
    .optional(),
  receiving_accounts: z.unknown().optional(),
  next_action: z.string().optional().nullable(),
  risk_score: z.coerce.number().min(0).max(100).optional(),
  last_contact_at: z.string().optional().nullable()
});

router.patch("/recovery-intakes/:id/monitoring", async (req, res) => {
  const id = z.string().uuid().parse(req.params.id);
  const body = monitoringSchema.parse(req.body);

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString()
  };

  for (const [key, value] of Object.entries(body)) {
    if (value !== undefined) patch[key] = value;
  }

  if (body.last_contact_at === null) {
    patch.last_contact_at = null;
  }

  const { data, error } = await supabaseAdmin
    .from("recovery_intakes")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  await supabaseAdmin.from("case_audit_events").insert({
    recovery_intake_id: id,
    action: "MONITORING_UPDATED",
    actor_email: req.authUser?.email ?? null,
    metadata: patch
  }).then(() => null);

  res.json({ success: true, data });
});

export default router;
