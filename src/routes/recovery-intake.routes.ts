import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase/admin.js";

const router = Router();

router.post("/", async (req, res) => {
  const {
    company_name,
    contact_name,
    email,
    phone,
    debtor_name,
    debtor_country,
    invoice_amount,
    currency,
    invoice_number,
    contract_exists,
    accepted_success_fee,
    documents_note
  } = req.body || {};

  if (!company_name || !contact_name || !email || !debtor_name || !invoice_amount) {
    return res.status(400).json({ success: false, error: "Missing required fields" });
  }

  if (!accepted_success_fee) {
    return res.status(400).json({ success: false, error: "15% success fee must be accepted" });
  }

  const { data, error } = await supabaseAdmin
    .from("recovery_intakes")
    .insert({
      company_name,
      contact_name,
      email,
      phone: phone || null,
      debtor_name,
      debtor_country: debtor_country || null,
      invoice_amount: Number(invoice_amount),
      currency: currency || "USD",
      invoice_number: invoice_number || null,
      contract_exists: Boolean(contract_exists),
      accepted_success_fee: true,
      documents_note: documents_note || null,
      status: "submitted"
    })
    .select("*")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  res.status(201).json({ success: true, data });
});

export default router;
