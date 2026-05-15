import { Router } from "express";
import { requireSupabaseAuth, requireAdmin } from "../middleware/supabase-auth.js";
import { supabaseAdmin } from "../lib/supabase/admin.js";

const router = Router();

router.use(requireSupabaseAuth, requireAdmin);

router.get("/", async (_req, res) => {
  const { data, error } = await supabaseAdmin
    .from("partner_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ success: false, error: error.message });
  res.status(200).json({ success: true, data: data || [] });
});

router.patch("/:id/status", async (req, res) => {
  const { approval_status } = req.body || {};
  const { data, error } = await supabaseAdmin
    .from("partner_applications")
    .update({ approval_status, updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .select("*")
    .single();

  if (error) return res.status(500).json({ success: false, error: error.message });
  res.status(200).json({ success: true, data });
});

export default router;
