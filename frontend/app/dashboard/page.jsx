"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [polls, setPolls] = useState([]);
  const [stories, setStories] = useState([]);
  const [minutes, setMinutes] = useState([]);
  const [minuteTitle, setMinuteTitle] = useState("");
  const [minuteFile, setMinuteFile] = useState(null);

  const load = async () => {
    const [complaintsData, pollsData, storiesData, minutesData] = await Promise.all([
        apiRequest("/complaints"),
        apiRequest("/polls"),
        apiRequest("/impact"),
        apiRequest("/meeting-minutes"),
    ]);
    setComplaints(complaintsData);
    setPolls(pollsData);
    setStories(storiesData);
    setMinutes(minutesData);
  };

  useEffect(() => {
    load().catch(() => {
      setComplaints([]);
      setPolls([]);
      setStories([]);
      setMinutes([]);
    });
  }, []);

  const uploadMinute = async (e) => {
    e.preventDefault();
    if (!minuteFile) return;

    const body = new FormData();
    body.append("title", minuteTitle);
    body.append("minute", minuteFile);

    await apiRequest("/meeting-minutes", {
      method: "POST",
      body,
    });

    setMinuteTitle("");
    setMinuteFile(null);
    await load();
  };

  return (
    <RequireAuth>
      <section className="grid gap-5 fade-in">
        <h1 className="text-3xl font-black">Operations Dashboard</h1>

        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard title="Complaints" value={complaints.length} />
          <SummaryCard title="Active Polls" value={polls.length} />
          <SummaryCard title="Impact Stories" value={stories.length} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Company Updates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {stories.slice(0, 4).map((story) => (
                <article key={story._id} className="rounded-lg border border-border p-3">
                  <p className="font-semibold">{story.problemRaised}</p>
                  <p className="text-sm text-muted-foreground">Action: {story.actionTaken}</p>
                  <p className="text-sm text-muted-foreground">Result: {story.result}</p>
                </article>
              ))}

              {stories.length === 0 && <p className="text-sm text-muted-foreground">No updates yet.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Meeting Minutes</CardTitle>
          </CardHeader>
          <CardContent>
            {(user?.role === "Secretariat" || user?.role === "Admin") && (
              <form className="mb-4 grid gap-3" onSubmit={uploadMinute}>
                <Input
                  required
                  placeholder="Meeting title"
                  value={minuteTitle}
                  onChange={(e) => setMinuteTitle(e.target.value)}
                />
                <Input type="file" accept="application/pdf,image/png,image/jpeg" onChange={(e) => setMinuteFile(e.target.files?.[0] || null)} />
                <Button type="submit">Upload Minute</Button>
              </form>
            )}

            <div className="grid gap-2">
              {minutes.map((minute) => (
                <a
                  key={minute._id}
                  className="rounded-md border border-border p-3 text-sm hover:bg-accent"
                  href={`${process.env.NEXT_PUBLIC_API_ORIGIN || "http://localhost:5000"}${minute.fileUrl}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {minute.title}
                </a>
              ))}
              {minutes.length === 0 && <p className="text-sm text-muted-foreground">No minutes uploaded.</p>}
            </div>
          </CardContent>
        </Card>
      </section>
    </RequireAuth>
  );
}

function SummaryCard({ title, value }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-black">{value}</p>
      </CardContent>
    </Card>
  );
}
