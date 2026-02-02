"use client";

import { DashboardLayout } from "@/components/dashboard-layout";
import { TaskCard } from "@/components/task-card";
import { ProgressBar } from "@/components/progress-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { tasks } from "@/lib/data/tasks";
import { internship } from "@/lib/data/user";
import { Calendar, Target, Award, Clock } from "lucide-react";

export default function DashboardPage() {
  const { user, authReady } = useAuth();

  // ⛔ wait until auth system finishes checking session
  if (!authReady) return null;

  // ⛔ auth resolved but user not logged in → layout will redirect
  if (!user) return null;

  const completedTasks = tasks.filter((t) => t.status === "reviewed").length;
  const submittedTasks = tasks.filter((t) => t.status === "submitted").length;
  const currentTask = tasks.find((t) => t.status === "open");

  const stats = [
    {
      label: "Completed Tasks",
      value: completedTasks,
      total: tasks.length,
      icon: Target,
      color: "text-success",
    },
    {
      label: "Pending Review",
      value: submittedTasks,
      icon: Clock,
      color: "text-warning",
    },
    {
      label: "Current Week",
      value: user.currentWeek || 1,
      total: internship.totalWeeks,
      icon: Calendar,
      color: "text-info",
    },
    {
      label: "Avg Score",
      value:
        tasks
          .filter((t) => t.score !== undefined)
          .reduce((sum, t) => sum + (t.score || 0), 0) /
        (tasks.filter((t) => t.score !== undefined).length || 1),
      suffix: "/10",
      icon: Award,
      color: "text-primary",
    },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Welcome back, {user.full_name.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground">
            {internship.name} - {internship.duration}
          </p>
        </div>

        {/* Progress Section */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">Your Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressBar
              value={user.currentWeek || 1}
              max={internship.totalWeeks}
            />
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-foreground">
                      {typeof stat.value === "number" && stat.value % 1 !== 0
                        ? stat.value.toFixed(1)
                        : stat.value}
                      {stat.total && (
                        <span className="text-sm font-normal text-muted-foreground">
                          /{stat.total}
                        </span>
                      )}
                      {stat.suffix && (
                        <span className="text-sm font-normal text-muted-foreground">
                          {stat.suffix}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Current Task */}
        {currentTask && (
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                Current Task
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskCard task={currentTask} />
            </CardContent>
          </Card>
        )}

        {/* All Tasks */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">
            All Tasks
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
