import { ForbiddenError } from "./app-error.js";

export function assertCompanyAccess(
  authCompanyId: string | null,
  resourceCompanyId: string | null
) {
  if (!authCompanyId || !resourceCompanyId || authCompanyId !== resourceCompanyId) {
    throw new ForbiddenError("Cross-tenant access denied");
  }
}

export function assertAdmin(role: string) {
  if (role !== "admin") {
    throw new ForbiddenError("Admin role required");
  }
}
