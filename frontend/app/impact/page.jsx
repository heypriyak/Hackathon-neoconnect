"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ImpactPage() {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [minutes, setMinutes] = useState([]);
  const [digest, setDigest] = useState([]);
  const [minuteSearch, setMinuteSearch] = useState("");
  const [form, setForm] = useState({ problemRaised: "", actionTaken: "", result: "" });

  const load = async () => {
    const [storiesData, minutesData, digestData] = await Promise.all([
      apiRequest("/impact"),
      apiRequest("/meeting-minutes"),
      apiRequest("/complaints/resolved-digest"),
    ]);
    setStories(storiesData);
    setMinutes(minutesData);
    setDigest(digestData);
  };

  useEffect(() => {
    load().catch(() => {
      setStories([]);
      setMinutes([]);
      setDigest([]);
    });
  }, []);

  const createStory = async (e) => {
    e.preventDefault();
    await apiRequest("/impact", {
      method: "POST",
      body: JSON.stringify(form),
    });
    setForm({ problemRaised: "", actionTaken: "", result: "" });
    load();
  };

  return (
    <RequireAuth>
      <section className="grid gap-5 fade-in">
        <h1 className="text-3xl font-black">Public Impact Hub</h1>

        {(user?.role === "Secretariat" || user?.role === "Admin") && (
          <Card>
            <CardHeader>
              <CardTitle>Add Impact Story</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="grid gap-3" onSubmit={createStory}>
                <Input
                  required
                  placeholder="Problem Raised"
                  value={form.problemRaised}
                  onChange={(e) => setForm((p) => ({ ...p, problemRaised: e.target.value }))}
                />
                <Input
                  required
                  placeholder="Action Taken"
                  value={form.actionTaken}
                  onChange={(e) => setForm((p) => ({ ...p, actionTaken: e.target.value }))}
                />
                <Input
                  required
                  placeholder="Result"
                  value={form.result}
                  onChange={(e) => setForm((p) => ({ ...p, result: e.target.value }))}
                />
                <Button type="submit">Publish Story</Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {stories.map((story) => (
            <Card key={story._id}>
              <CardContent className="grid gap-2 pt-5 md:grid-cols-3">
                <p><strong>Problem Raised:</strong> {story.problemRaised}</p>
                <p><strong>Action Taken:</strong> {story.actionTaken}</p>
                <p><strong>Result:</strong> {story.result}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quarterly Digest (Resolved Cases)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {digest.map((entry) => (
                <article key={entry.trackingId} className="rounded-lg border border-border p-3">
                  <p className="font-semibold">{entry.title}</p>
                  <p className="text-sm text-muted-foreground">{entry.summary}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {entry.trackingId} | Severity: {entry.severity}
                  </p>
                </article>
              ))}
              {digest.length === 0 && (
                <p className="text-sm text-muted-foreground">No resolved cases yet for digest.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Minutes Archive</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Search minutes by title"
              value={minuteSearch}
              onChange={(e) => setMinuteSearch(e.target.value)}
              className="mb-3"
            />
            <div className="grid gap-2">
              {minutes
                .filter((minute) =>
                  minute.title.toLowerCase().includes(minuteSearch.trim().toLowerCase())
                )
                .map((minute) => (
                  <a
                    key={minute._id}
                    href={`${process.env.NEXT_PUBLIC_API_ORIGIN || "http://localhost:5000"}${minute.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-border p-3 text-sm hover:bg-accent"
                  >
                    {minute.title}
                  </a>
                ))}
              {minutes.length === 0 && (
                <p className="text-sm text-muted-foreground">No meeting minutes uploaded yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </section>
    </RequireAuth>
  );
}
