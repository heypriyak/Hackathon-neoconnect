"use client";

import { Bar, BarChart, CartesianGrid, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ["#1f7a8c", "#bfdbf7", "#e1e5f2", "#022b3a", "#f4a261", "#2a9d8f"];

export default function AnalyticsCharts({ data }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <ChartCard title="Open Cases by Department">
        <BarChart data={data.openByDepartment}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#264653" />
        </BarChart>
      </ChartCard>

      <ChartCard title="Complaints by Department">
        <BarChart data={data.byDepartment}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#1f7a8c" />
        </BarChart>
      </ChartCard>

      <ChartCard title="Complaints by Category">
        <PieChart>
          <Pie data={data.byCategory} dataKey="value" nameKey="name" outerRadius={100} label>
            {data.byCategory.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ChartCard>

      <ChartCard title="Complaints by Severity">
        <BarChart data={data.bySeverity}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#f4a261" />
        </BarChart>
      </ChartCard>

      <ChartCard title="Complaints by Status">
        <BarChart data={data.byStatus}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#2a9d8f" />
        </BarChart>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
