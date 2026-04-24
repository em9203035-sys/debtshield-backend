export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          name: string;
          country: string | null;
          industry: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          country?: string | null;
          industry?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["companies"]["Insert"]>;
      };
      users: {
        Row: {
          id: string;
          company_id: string | null;
          full_name: string | null;
          email: string;
          role: "client" | "partner" | "admin";
          created_at: string;
        };
        Insert: {
          id: string;
          company_id?: string | null;
          full_name?: string | null;
          email: string;
          role: "client" | "partner" | "admin";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      counterparties: {
        Row: {
          id: string;
          company_id: string;
          legal_name: string;
          email: string | null;
          country: string | null;
          risk_band: "low" | "moderate" | "high" | "critical";
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          legal_name: string;
          email?: string | null;
          country?: string | null;
          risk_band?: "low" | "moderate" | "high" | "critical";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["counterparties"]["Insert"]>;
      };
      contracts: {
        Row: {
          id: string;
          company_id: string;
          counterparty_id: string | null;
          title: string;
          jurisdiction: string | null;
          status: "draft" | "active" | "disputed" | "closed";
          file_url: string | null;
          protected_flag: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          counterparty_id?: string | null;
          title: string;
          jurisdiction?: string | null;
          status?: "draft" | "active" | "disputed" | "closed";
          file_url?: string | null;
          protected_flag?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contracts"]["Insert"]>;
      };
      invoices: {
        Row: {
          id: string;
          company_id: string;
          contract_id: string | null;
          counterparty_id: string | null;
          protected_transaction_id: string;
          amount: number;
          currency: string;
          due_date: string;
          payment_status: "unpaid" | "paid" | "overdue" | "partial" | "escalated";
          payment_link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          contract_id?: string | null;
          counterparty_id?: string | null;
          protected_transaction_id: string;
          amount: number;
          currency?: string;
          due_date: string;
          payment_status?: "unpaid" | "paid" | "overdue" | "partial" | "escalated";
          payment_link?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
      };
      payments: {
        Row: {
          id: string;
          invoice_id: string;
          provider: string;
          provider_reference: string | null;
          amount: number;
          status: "pending" | "paid" | "failed" | "refunded";
          paid_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          provider?: string;
          provider_reference?: string | null;
          amount: number;
          status: "pending" | "paid" | "failed" | "refunded";
          paid_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
      };
      partners: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          firm_name: string | null;
          jurisdictions: string[];
          service_types: string[];
          approval_status: "pending" | "approved" | "rejected";
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          firm_name?: string | null;
          jurisdictions?: string[];
          service_types?: string[];
          approval_status?: "pending" | "approved" | "rejected";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["partners"]["Insert"]>;
      };
      escalations: {
        Row: {
          id: string;
          invoice_id: string;
          stage: "reminder_1" | "reminder_2" | "final_notice" | "partner_assigned" | "resolved";
          status: "open" | "in_progress" | "resolved" | "closed";
          triggered_at: string;
          assigned_partner_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          stage?: "reminder_1" | "reminder_2" | "final_notice" | "partner_assigned" | "resolved";
          status?: "open" | "in_progress" | "resolved" | "closed";
          triggered_at?: string;
          assigned_partner_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["escalations"]["Insert"]>;
      };
      partner_assignments: {
        Row: {
          id: string;
          escalation_id: string;
          partner_id: string;
          status: "assigned" | "accepted" | "declined" | "completed";
          notes: string | null;
          assigned_at: string;
        };
        Insert: {
          id?: string;
          escalation_id: string;
          partner_id: string;
          status?: "assigned" | "accepted" | "declined" | "completed";
          notes?: string | null;
          assigned_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["partner_assignments"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      risk_events: {
        Row: {
          id: string;
          company_id: string;
          counterparty_id: string | null;
          invoice_id: string | null;
          event_type: string;
          severity: number;
          details: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          counterparty_id?: string | null;
          invoice_id?: string | null;
          event_type: string;
          severity: number;
          details?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["risk_events"]["Insert"]>;
      };
      risk_scores: {
        Row: {
          id: string;
          counterparty_id: string;
          score: number;
          risk_band: "low" | "moderate" | "high" | "critical";
          rationale: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          counterparty_id: string;
          score: number;
          risk_band: "low" | "moderate" | "high" | "critical";
          rationale: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["risk_scores"]["Insert"]>;
      };
    };
  };
}
