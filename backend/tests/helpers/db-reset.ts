import { db } from "../../src/config/db.js";

const TABLES = [
  "audit_logs",
  "notifications",
  "partner_assignments",
  "escalations",
  "payments",
  "invoices",
  "contracts",
  "risk_scores",
  "risk_events",
  "counterparties",
  "company_members",
  "refresh_tokens",
  "user_sessions",
  "partners",
  "users",
  "contract_templates",
  "companies"
];

export async function resetTestDb() {
  for (const table of TABLES) {
    const { error } = await db.from(table).delete().neq("id", "00000000-0000-0000-0000-000000000000");
    if (error) {
      throw new Error(`Failed to clear ${table}: ${error.message}`);
    }
  }
}
