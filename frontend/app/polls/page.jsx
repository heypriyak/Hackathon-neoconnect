"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import PollCard from "@/components/PollCard";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PollsPage() {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const loadPolls = async () => {
    const data = await apiRequest("/polls");
    setPolls(data);
  };

  useEffect(() => {
    loadPolls().catch(() => setPolls([]));
  }, []);

  const createPoll = async (e) => {
    e.preventDefault();
    await apiRequest("/polls", {
      method: "POST",
      body: JSON.stringify({ question, options: options.filter(Boolean) }),
    });
    setQuestion("");
    setOptions(["", ""]);
    loadPolls();
  };

  const vote = async (pollId, optionIndex) => {
    try {
      await apiRequest(`/polls/${pollId}/vote`, {
        method: "POST",
        body: JSON.stringify({ optionIndex }),
      });
      loadPolls();
    } catch (_error) {
      // Keep UX simple; backend handles one-vote rule.
    }
  };

  return (
    <RequireAuth>
      <section className="grid gap-5 fade-in">
        <h1 className="text-3xl font-black">Poll Center</h1>

        {(user?.role === "Secretariat" || user?.role === "Admin") && (
          <Card>
            <CardHeader>
              <CardTitle>Create Poll</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="grid gap-3" onSubmit={createPoll}>
                <Input required placeholder="Question" value={question} onChange={(e) => setQuestion(e.target.value)} />
                {options.map((option, index) => (
                  <Input
                    key={`opt-${index}`}
                    required
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) =>
                      setOptions((prev) => {
                        const next = [...prev];
                        next[index] = e.target.value;
                        return next;
                      })
                    }
                  />
                ))}
                <Button type="button" variant="outline" onClick={() => setOptions((prev) => [...prev, ""]) }>
                  Add Option
                </Button>
                <Button type="submit">Publish Poll</Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {polls.map((poll) => (
            <PollCard key={poll._id} poll={poll} role={user?.role} onVote={vote} />
          ))}
        </div>
      </section>
    </RequireAuth>
  );
}
