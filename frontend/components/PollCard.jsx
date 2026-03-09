"use client";

import { Pie, PieChart, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ["#1f7a8c", "#f4a261", "#2a9d8f", "#264653", "#e76f51"];

export default function PollCard({ poll, role, onVote }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{poll.question}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          {poll.options.map((option, index) => (
            <Button
              key={`${poll._id}-${option.text}`}
              variant="outline"
              onClick={() => onVote(poll._id, index)}
              disabled={role !== "Staff"}
            >
              {option.text}
            </Button>
          ))}
        </div>

        <div className="mt-4 h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={poll.results} dataKey="votes" nameKey="name" outerRadius={80} label>
                {poll.results.map((result, index) => (
                  <Cell key={result.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
