import { RecoveryIntakeInput } from "../validation/recovery-intake.validation.js";
import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function createRecoveryIntake(input: RecoveryIntakeInput) {
  const payload = {
    ...input,
    status: "submitted"
  };

  const { data, error } = await supabaseAdmin
    .from("recovery_intakes")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create recovery intake: ${error.message}`);
  }

  return data;
}
