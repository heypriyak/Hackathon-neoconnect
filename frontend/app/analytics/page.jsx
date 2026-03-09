"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import AnalyticsCharts from "@/components/AnalyticsCharts";
import { apiRequest } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const initialData = {
  openByDepartment: [],
  byDepartment: [],
  byCategory: [],
  bySeverity: [],
  byStatus: [],
  hotspots: [],
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(initialData);

  useEffect(() => {
    apiRequest("/complaints/analytics/summary")
      .then(setAnalytics)
      .catch(() => setAnalytics(initialData));
  }, []);

  return (
    <RequireAuth allowedRoles={["Secretariat", "Admin"]}>
      <section className="grid gap-5 fade-in">
        <h1 className="text-3xl font-black">Analytics Dashboard</h1>
        <AnalyticsCharts data={analytics} />

        <Card>
          <CardHeader>
            <CardTitle>Department Hotspots</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.hotspots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hotspots detected.</p>
            ) : (
              <ul className="grid gap-2 text-sm">
                {analytics.hotspots.map((hotspot) => (
                  <li key={`${hotspot.department}-${hotspot.category}`} className="rounded-md border border-border p-3">
                    <strong>{hotspot.department}</strong> - {hotspot.category} ({hotspot.count} complaints)
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </RequireAuth>
  );
}
