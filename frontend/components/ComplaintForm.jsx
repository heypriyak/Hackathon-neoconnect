"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ComplaintForm() {
  const [formData, setFormData] = useState({
    category: "Safety",
    department: "",
    location: "",
    severity: "Low",
    description: "",
    anonymous: false,
  });
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => payload.append(key, value));
      Array.from(files).forEach((file) => payload.append("attachments", file));

      const complaint = await apiRequest("/complaints", {
        method: "POST",
        body: payload,
      });

      setMessage(`Submitted successfully. Tracking ID: ${complaint.trackingId}`);
      setFormData({
        category: "Safety",
        department: "",
        location: "",
        severity: "Low",
        description: "",
        anonymous: false,
      });
      setFiles([]);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit Feedback / Complaint</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label>Category</Label>
            <select
              className="h-10 rounded-md border border-border bg-card px-3 text-sm"
              value={formData.category}
              onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
            >
              <option>Safety</option>
              <option>Policy</option>
              <option>Facilities</option>
              <option>HR</option>
              <option>Other</option>
            </select>
          </div>

          <div className="grid gap-2 md:grid-cols-2 md:gap-4">
            <div className="grid gap-2">
              <Label>Department</Label>
              <Input
                value={formData.department}
                onChange={(e) => setFormData((prev) => ({ ...prev, department: e.target.value }))}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label>Location</Label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Severity</Label>
            <select
              className="h-10 rounded-md border border-border bg-card px-3 text-sm"
              value={formData.severity}
              onChange={(e) => setFormData((prev) => ({ ...prev, severity: e.target.value }))}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <div className="grid gap-2">
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label>Attachment (Photo or PDF)</Label>
            <Input
              type="file"
              accept="image/png,image/jpeg,application/pdf"
              multiple
              onChange={(e) => setFiles(e.target.files || [])}
            />
          </div>

          <div className="flex items-center gap-3">
            <Switch
              checked={formData.anonymous}
              onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, anonymous: checked }))}
            />
            <span className="text-sm">Submit anonymously</span>
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Complaint"}
          </Button>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
