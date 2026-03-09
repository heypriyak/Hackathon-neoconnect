"use client";

import RequireAuth from "@/components/RequireAuth";
import ComplaintForm from "@/components/ComplaintForm";

export default function SubmitComplaintPage() {
  return (
    <RequireAuth allowedRoles={["Staff", "Secretariat", "Case Manager", "Admin"]}>
      <div className="mx-auto max-w-3xl fade-in">
        <ComplaintForm />
      </div>
    </RequireAuth>
  );
}
