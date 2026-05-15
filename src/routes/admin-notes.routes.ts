import { Router } from "express";
import { requireSupabaseAuth, requireAdmin } from "../middleware/supabase-auth.js";
import { supabaseAdmin } from "../lib/supabase/admin.js";

const router = Router();

router.use(requireSupabaseAuth, requireAdmin);

router.get("/", async (req, res) => {
  const owner_type = req.query.owner_type as string;
  const owner_id = req.query.owner_id as string;

  const { data, error } = await supabaseAdmin
    .from("admin_notes")
    .select("*")
    .eq("owner_type", owner_type)
    .eq("owner_id", owner_id)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ success: false, error: error.message });
  res.status(200).json({ success: true, data: data || [] });
});

router.post("/", async (req, res) => {
  const { owner_type, owner_id, note } = req.body || {};

  const { data, error } = await supabaseAdmin
    .from("admin_notes")
    .insert({
      owner_type,
      owner_id,
      note,
      author_user_id: null,
      author_email: "admin@local"
    })
    .select("*")
    .single();

  if (error) return res.status(500).json({ success: false, error: error.message });
  res.status(201).json({ success: true, data });
});

export default router;
