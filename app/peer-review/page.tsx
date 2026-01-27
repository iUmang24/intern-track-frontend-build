"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { peerReviewAssignments } from "@/lib/data/submissions";
import { tasks } from "@/lib/data/tasks";
import { ExternalLink, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface ReviewForm {
  score: string;
  feedback: string;
}

export default function PeerReviewPage() {
  const [reviews, setReviews] = useState<Record<string, ReviewForm>>({});
  const [submittedReviews, setSubmittedReviews] = useState<Set<string>>(new Set());
  const [loadingReview, setLoadingReview] = useState<string | null>(null);
  const [allCompleted, setAllCompleted] = useState(false);

  const pendingReviews = peerReviewAssignments.filter((s) => !submittedReviews.has(s.id));
  const completedCount = submittedReviews.size;
  const totalRequired = peerReviewAssignments.length;

  const getTask = (taskId: string) => tasks.find((t) => t.id === taskId);

  const handleReviewChange = (submissionId: string, field: keyof ReviewForm, value: string) => {
    setReviews((prev) => ({
      ...prev,
      [submissionId]: {
        ...prev[submissionId],
        [field]: value,
      },
    }));
  };

  const handleSubmitReview = async (submissionId: string) => {
    const review = reviews[submissionId];
    if (!review?.score || !review?.feedback?.trim()) return;

    setLoadingReview(submissionId);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    setSubmittedReviews((prev) => new Set([...prev, submissionId]));
    setLoadingReview(null);

    // Check if all reviews are completed
    if (submittedReviews.size + 1 >= totalRequired) {
      setAllCompleted(true);
    }
  };

  const isReviewValid = (submissionId: string) => {
    const review = reviews[submissionId];
    const score = Number.parseInt(review?.score || "0");
    return score >= 1 && score <= 10 && review?.feedback?.trim();
  };

  if (allCompleted) {
    return (
      <DashboardLayout title="Peer Review">
        <div className="max-w-lg mx-auto text-center py-12">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Peer Review Completed!</h2>
          <p className="text-muted-foreground mb-6">
            Thank you for reviewing your peers{"'"} work. Your next task is now unlocked!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Peer Review">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Peer Review</h1>
          <p className="text-muted-foreground">
            Review submissions from your peers to unlock your next task.
          </p>
        </div>

        {/* Progress Alert */}
        <Card className="bg-info/5 border-info/20">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-info shrink-0" />
            <p className="text-foreground text-sm">
              <span className="font-medium">
                {completedCount} of {totalRequired} reviews completed.
              </span>{" "}
              {pendingReviews.length > 0
                ? "Complete all reviews to unlock your next task."
                : "All reviews completed!"}
            </p>
          </CardContent>
        </Card>

        {/* Submissions to Review */}
        <div className="space-y-6">
          {peerReviewAssignments.map((submission) => {
            const task = getTask(submission.taskId);
            const isCompleted = submittedReviews.has(submission.id);
            const review = reviews[submission.id] || { score: "", feedback: "" };
            const isLoading = loadingReview === submission.id;

            return (
              <Card
                key={submission.id}
                className={`bg-card border-border ${isCompleted ? "opacity-60" : ""}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{submission.userName}{"'"}s Submission</CardTitle>
                      <CardDescription>
                        Week {task?.week}: {task?.title}
                      </CardDescription>
                    </div>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-success/10 text-success">
                        <CheckCircle className="w-3 h-3" />
                        Reviewed
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Links */}
                  <div className="flex flex-wrap gap-4">
                    <a
                      href={submission.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      GitHub Repository
                    </a>
                    <a
                      href={submission.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Live Demo
                    </a>
                  </div>

                  {/* Notes */}
                  {submission.notes && (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Notes: </span>
                        {submission.notes}
                      </p>
                    </div>
                  )}

                  {/* Self-checks */}
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(submission.selfChecks).map(([key, value]) => (
                      <span
                        key={key}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs ${
                          value
                            ? "bg-success/10 text-success"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {value ? <CheckCircle className="w-3 h-3" /> : null}
                        {key === "responsive"
                          ? "Responsive"
                          : key === "readmeAdded"
                            ? "README"
                            : "Live Link"}
                      </span>
                    ))}
                  </div>

                  {/* Review Form */}
                  {!isCompleted && (
                    <div className="space-y-4 pt-4 border-t border-border">
                      <div className="grid sm:grid-cols-[120px_1fr] gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`score-${submission.id}`}>Score (1-10)</Label>
                          <Input
                            id={`score-${submission.id}`}
                            type="number"
                            min="1"
                            max="10"
                            placeholder="1-10"
                            value={review.score}
                            onChange={(e) =>
                              handleReviewChange(submission.id, "score", e.target.value)
                            }
                            className="bg-secondary border-border"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`feedback-${submission.id}`}>Feedback</Label>
                          <Textarea
                            id={`feedback-${submission.id}`}
                            placeholder="Provide constructive feedback on the submission..."
                            value={review.feedback}
                            onChange={(e) =>
                              handleReviewChange(submission.id, "feedback", e.target.value)
                            }
                            className="bg-secondary border-border min-h-[80px]"
                          />
                        </div>
                      </div>
                      <Button
                        onClick={() => handleSubmitReview(submission.id)}
                        disabled={!isReviewValid(submission.id) || isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          "Submit Review"
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
