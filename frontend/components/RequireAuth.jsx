"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RequireAuth({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    if (!loading && user && allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [loading, user, router, allowedRoles]);

  if (loading || !user) {
    return <div className="p-6 text-sm text-muted-foreground">Loading session...</div>;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div className="p-6 text-sm text-muted-foreground">Checking permissions...</div>;
  }

  return children;
}
