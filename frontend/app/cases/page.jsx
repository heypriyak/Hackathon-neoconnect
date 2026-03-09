"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import CaseTable from "@/components/CaseTable";

export default function CasesPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [managers, setManagers] = useState([]);

  const load = async () => {
    // Always keep complaints visible, even if manager list request fails.
    const complaintsData = await apiRequest("/complaints");
    setComplaints(complaintsData);

    if (user?.role === "Secretariat" || user?.role === "Admin") {
      try {
        const caseManagers = await apiRequest("/admin/case-managers");
        setManagers(caseManagers);
      } catch (_error) {
        setManagers([]);
      }
    } else {
      setManagers([]);
    }
  };

  useEffect(() => {
    if (user) {
      load().catch(() => {
        // If complaint fetch itself fails, keep last known UI state.
      });
    }
  }, [user]);

  return (
    <RequireAuth>
      <section className="grid gap-4 fade-in">
        <h1 className="text-3xl font-black">Case Management</h1>
        <CaseTable complaints={complaints} role={user?.role} caseManagers={managers} onRefresh={load} />
      </section>
    </RequireAuth>
  );
}
