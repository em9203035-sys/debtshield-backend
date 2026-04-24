import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase/admin.js";

const router = Router();

router.post("/", async (req, res) => {
  const {
    full_name,
    email,
    phone,
    country,
    jurisdictions,
    education,
    years_experience,
    specializations,
    licenses,
    documents_note,
    accepted_terms
  } = req.body || {};

  if (!full_name || !email || !accepted_terms) {
    return res.status(400).json({ success: false, error: "Missing required fields" });
  }

  const { data, error } = await supabaseAdmin
    .from("partner_applications")
    .insert({
      full_name,
      email,
      phone: phone || null,
      country: country || null,
      jurisdictions: jurisdictions || null,
      education: education || null,
      years_experience: years_experience ? Number(years_experience) : null,
      specializations: specializations || null,
      licenses: licenses || null,
      documents_note: documents_note || null,
      accepted_terms: true,
      approval_status: "pending"
    })
    .select("*")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  res.status(201).json({ success: true, data });
});

export default router;
