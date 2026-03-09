"use client";

import { useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const statusOptions = ["New", "Assigned", "In Progress", "Pending", "Resolved", "Escalated"];

export default function CaseTable({ complaints, role, caseManagers = [], onRefresh }) {
  const [workingId, setWorkingId] = useState(null);

  const sortedComplaints = useMemo(() => {
    return [...complaints].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [complaints]);

  const assign = async (complaintId, managerId) => {
    setWorkingId(complaintId);
    try {
      await apiRequest(`/complaints/${complaintId}/assign`, {
        method: "PATCH",
        body: JSON.stringify({ assignedTo: managerId }),
      });
      onRefresh();
    } finally {
      setWorkingId(null);
    }
  };

  const update = async (complaintId, status, note) => {
    setWorkingId(complaintId);
    try {
      await apiRequest(`/complaints/${complaintId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, note }),
      });
      onRefresh();
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border bg-accent/40">
          <tr>
            <th className="p-3">Tracking ID</th>
            <th className="p-3">Category</th>
            <th className="p-3">Department</th>
            <th className="p-3">Severity</th>
            <th className="p-3">Status</th>
            <th className="p-3">Assigned</th>
            <th className="p-3">Action</th>
          </tr>
        </thead>
        <tbody>
          {sortedComplaints.map((c) => (
            <tr key={c._id} className="border-b border-border/70">
              <td className="p-3 font-semibold">{c.trackingId}</td>
              <td className="p-3">{c.category}</td>
              <td className="p-3">{c.department}</td>
              <td className="p-3">{c.severity}</td>
              <td className="p-3">
                <Badge>{c.status}</Badge>
              </td>
              <td className="p-3">{c.assignedTo?.name || "Unassigned"}</td>
              <td className="p-3">
                {(role === "Secretariat" || role === "Admin") && (
                  <select
                    className="h-9 rounded-md border border-border bg-background px-2"
                    onChange={(e) => e.target.value && assign(c._id, e.target.value)}
                    defaultValue=""
                    disabled={workingId === c._id}
                  >
                    <option value="">Assign</option>
                    {caseManagers.map((manager) => (
                      <option key={manager._id} value={manager._id}>
                        {manager.name}
                      </option>
                    ))}
                  </select>
                )}

                {(role === "Case Manager" || role === "Secretariat" || role === "Admin") && (
                  <CaseUpdatePanel complaintId={c._id} onSubmit={update} busy={workingId === c._id} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CaseUpdatePanel({ complaintId, onSubmit, busy }) {
  const [status, setStatus] = useState("In Progress");
  const [note, setNote] = useState("");

  return (
    <div className="mt-2 grid gap-2">
      <select
        className="h-9 rounded-md border border-border bg-background px-2"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        {statusOptions.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <Input placeholder="Add note" value={note} onChange={(e) => setNote(e.target.value)} />
      <Button size="sm" onClick={() => onSubmit(complaintId, status, note)} disabled={busy}>
        Update
      </Button>
    </div>
  );
}
