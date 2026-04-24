import "express";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        companyId: string | null;
        role: "client" | "partner" | "admin";
        email: string;
      };
    }
  }
}

export {};
