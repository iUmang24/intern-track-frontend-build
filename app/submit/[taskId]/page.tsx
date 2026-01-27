"use client";

import React from "react"

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tasks } from "@/lib/data/tasks";
import { ArrowLeft, Loader2, CheckCircle } from "lucide-react";

interface SubmitPageProps {
  params: Promise<{ taskId: string }>;
}

export default function SubmitPage({ params }: SubmitPageProps) {
  const { taskId } = use(params);
  const task = tasks.find((t) => t.id === taskId);
  const router = useRouter();

  const [formData, setFormData] = useState({
    githubLink: "",
    liveLink: "",
    notes: "",
  });

  const [selfChecks, setSelfChecks] = useState({
    responsive: false,
    readmeAdded: false,
    liveLinkWorks: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!task) {
    notFound();
  }

  if (task.status === "locked") {
    router.push("/dashboard");
    return null;
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.githubLink.trim()) {
      newErrors.githubLink = "GitHub link is required";
    } else if (!formData.githubLink.includes("github.com")) {
      newErrors.githubLink = "Please enter a valid GitHub URL";
    }

    if (!formData.liveLink.trim()) {
      newErrors.liveLink = "Live link is required";
    } else if (!formData.liveLink.startsWith("http")) {
      newErrors.liveLink = "Please enter a valid URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <DashboardLayout title="Submission Complete">
        <div className="max-w-lg mx-auto text-center py-12">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Submission Successful!</h2>
          <p className="text-muted-foreground mb-6">
            Your work for Week {task.week} has been submitted. Complete your peer reviews to help others and unlock
            your next task.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link href="/peer-review">Complete Peer Reviews</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard">Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Submit Work">
      <div className="max-w-2xl mx-auto">
        <Link
          href={`/task/${taskId}`}
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Task
        </Link>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Submit Your Work</CardTitle>
            <CardDescription>
              Week {task.week}: {task.title}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="githubLink">GitHub Repository Link</Label>
                <Input
                  id="githubLink"
                  placeholder="https://github.com/username/repo"
                  value={formData.githubLink}
                  onChange={(e) => setFormData({ ...formData, githubLink: e.target.value })}
                  className="bg-secondary border-border"
                />
                {errors.githubLink && <p className="text-xs text-destructive">{errors.githubLink}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="liveLink">Live Demo Link</Label>
                <Input
                  id="liveLink"
                  placeholder="https://your-project.vercel.app"
                  value={formData.liveLink}
                  onChange={(e) => setFormData({ ...formData, liveLink: e.target.value })}
                  className="bg-secondary border-border"
                />
                {errors.liveLink && <p className="text-xs text-destructive">{errors.liveLink}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any notes about your implementation, challenges faced, or extra features..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="bg-secondary border-border min-h-[100px]"
                />
              </div>

              <div className="space-y-4">
                <Label>Self-Check Checklist</Label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id="responsive"
                      checked={selfChecks.responsive}
                      onCheckedChange={(checked) =>
                        setSelfChecks({ ...selfChecks, responsive: checked as boolean })
                      }
                    />
                    <Label htmlFor="responsive" className="text-sm font-normal cursor-pointer">
                      My project is responsive (works on mobile and desktop)
                    </Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id="readme"
                      checked={selfChecks.readmeAdded}
                      onCheckedChange={(checked) =>
                        setSelfChecks({ ...selfChecks, readmeAdded: checked as boolean })
                      }
                    />
                    <Label htmlFor="readme" className="text-sm font-normal cursor-pointer">
                      I have added a README file to my repository
                    </Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id="liveWorks"
                      checked={selfChecks.liveLinkWorks}
                      onCheckedChange={(checked) =>
                        setSelfChecks({ ...selfChecks, liveLinkWorks: checked as boolean })
                      }
                    />
                    <Label htmlFor="liveWorks" className="text-sm font-normal cursor-pointer">
                      My live link is working and accessible
                    </Label>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Work"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
