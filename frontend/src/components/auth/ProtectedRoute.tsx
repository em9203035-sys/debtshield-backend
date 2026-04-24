"use client";

import { getStoredUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function ProtectedRoute({
  children,
  allowedRoles
}: {
  children: React.ReactNode;
  allowedRoles?: Array<"client" | "partner" | "admin">;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const user = getStoredUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      if (user.role === "admin") router.replace("/dashboard/admin");
      else if (user.role === "partner") router.replace("/dashboard/partner");
      else router.replace("/dashboard/client");
      return;
    }

    setReady(true);
  }, [allowedRoles, router]);

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-gray-500">
        Checking access...
      </div>
    );
  }

  return <>{children}</>;
}
