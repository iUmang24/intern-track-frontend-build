"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
// import { internship } from "@/lib/data/user";
import { tasks } from "@/lib/data/tasks";
import { Download, Award, Lock, Calendar, Star } from "lucide-react";

export default function CertificatePage() {
  const { user } = useAuth();
  const [isDownloading, setIsDownloading] = useState(false);

  const completedTasks = tasks.filter((t) => t.status === "reviewed").length;
  const totalTasks = tasks.length;
  const isEligible = completedTasks === totalTasks;

  // Calculate final score (average of all task scores)
  const finalScore =
    tasks.reduce((sum, t) => sum + (t.score || 0), 0) / totalTasks;

  // Generate a certificate ID
  const certificateId = `CERT-${user?.id?.toUpperCase().slice(0, 4)}-${Date.now().toString(36).toUpperCase()}`;

  const handleDownload = async () => {
    setIsDownloading(true);
    // Simulate download
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsDownloading(false);
    // In a real app, this would trigger PDF generation and download
    alert("PDF download would start here in a production app!");
  };

  if (!isEligible) {
    return (
      <DashboardLayout title="Certificate">
        <div className="max-w-lg mx-auto text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Certificate Locked</h2>
          <p className="text-muted-foreground mb-6">
            Complete all {totalTasks} tasks to unlock your certificate. You{"'"}ve completed{" "}
            {completedTasks} so far.
          </p>
          <div className="w-full bg-muted rounded-full h-3 mb-6">
            <div
              className="bg-primary h-3 rounded-full transition-all"
              style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {totalTasks - completedTasks} more tasks to go!
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Certificate">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Congratulations!
          </h1>
          <p className="text-muted-foreground">
            {/* You have successfully completed the {internship.name}. */}
          </p>
        </div>

        {/* Certificate Preview */}
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-0">
            <div className="relative bg-gradient-to-br from-card via-secondary to-card p-8 sm:p-12">
              {/* Decorative Elements */}
              <div className="absolute top-0 left-0 w-32 h-32 border-l-4 border-t-4 border-primary/30 rounded-tl-3xl" />
              <div className="absolute bottom-0 right-0 w-32 h-32 border-r-4 border-b-4 border-primary/30 rounded-br-3xl" />

              <div className="relative text-center space-y-6">
                {/* Logo */}
                <div className="flex items-center justify-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-lg">IT</span>
                  </div>
                  <span className="text-2xl font-bold text-foreground">InternTrack</span>
                </div>

                {/* Title */}
                <div>
                  <p className="text-sm uppercase tracking-widest text-muted-foreground mb-2">
                    Certificate of Completion
                  </p>
                  <div className="w-24 h-0.5 bg-primary mx-auto" />
                </div>

                {/* Recipient */}
                <div className="py-6">
                  <p className="text-muted-foreground mb-2">This is to certify that</p>
                  <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
                    {user?.name || "Student Name"}
                  </h2>
                  <p className="text-muted-foreground">has successfully completed the</p>
                </div>

                {/* Program */}
                <div className="py-4">
                  <h3 className="text-xl sm:text-2xl font-semibold text-primary">
                    {/* {internship.name} */}
                  </h3>
                  {/* <p className="text-muted-foreground">{internship.duration} Program</p> */}
                </div>

                {/* Score */}
                <div className="flex items-center justify-center gap-6 py-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-primary mb-1">
                      <Star className="w-5 h-5 fill-primary" />
                      <span className="text-2xl font-bold">{finalScore.toFixed(1)}</span>
                      <span className="text-muted-foreground">/10</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Final Score</p>
                  </div>
                  <div className="w-px h-12 bg-border" />
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-foreground mb-1">
                      <Award className="w-5 h-5 text-primary" />
                      <span className="text-2xl font-bold">{totalTasks}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Tasks Completed</p>
                  </div>
                </div>

                {/* Date & ID */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Issued: {new Date().toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}</span>
                  </div>
                  <div className="hidden sm:block w-1 h-1 bg-muted-foreground rounded-full" />
                  <div>
                    <span>Certificate ID: {certificateId}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Download Button */}
        <div className="text-center">
          <Button size="lg" onClick={handleDownload} disabled={isDownloading} className="gap-2">
            {isDownloading ? (
              <>
                <Download className="w-5 h-5 animate-pulse" />
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Download Certificate (PDF)
              </>
            )}
          </Button>
          <p className="text-sm text-muted-foreground mt-3">
            Your certificate will be downloaded as a PDF file.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
