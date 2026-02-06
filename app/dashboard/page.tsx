"use client";

import { useEffect, useState } from "react";
import { TaskCard } from "@/components/task-card";
import { ProgressBar } from "@/components/progress-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
// import { tasks } from "@/lib/data/tasks";
// import { internship } from "@/lib/data/user";
import { Calendar, Target, Award, Clock } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";
import { hardLogout } from "@/lib/hardLogout";

export default function DashboardPage() {
  const { user, authReady, accessToken } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady || !user || !accessToken) return;

    const fetchDashboard = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/students/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

         // 🔥 TOKEN EXPIRED
            if (res.status === 401 || res.status === 403) {
              hardLogout();
              return false;
            }

        const json = await res.json();

        if (json.success) {
          setDashboardData(json.data);
        }
      } catch (err) {
        console.error("Dashboard API error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [authReady, user, accessToken]);

  // ⛔ wait until auth system finishes checking session
  if (!authReady) return null;
  if (loading) return <div className="text-center p-6">Loading dashboard...</div>;

  // ⛔ auth resolved but user not logged in
  // redirect is handled by app/dashboard/layout.tsx
  if (!user) return null;

  const header = dashboardData?.header;
  const statsApi = dashboardData?.stats;
  const tasks = dashboardData?.tasks || [];
  const currentTaskApi = dashboardData?.currentTask;

  const completedTasks = statsApi?.completed_tasks ?? 0;
  const submittedTasks = statsApi?.pending_review ?? 0;
  const currentTask = currentTaskApi;

  const mapTaskForCard = (task: any) => ({
    id: task.student_task_id,
    week: task.week_number,
    status: task.status,
    title: task.title,
    description: task.description,
    deadline: task.due_date,
    score: task.score ?? 0,
  });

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
      value: header?.current_week ?? 1,
      total: header?.total_weeks ?? 1,
      icon: Calendar,
      color: "text-info",
    },
    {
      label: "Avg Score",
      value: statsApi?.avg_score ?? 0,
      suffix: "/10",
      icon: Award,
      color: "text-primary",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
          Welcome back, {user.full_name}!
        </h1>
        <p className="text-muted-foreground">
          {header?.project_title} - {header?.total_weeks} Weeks
        </p>
      </div>

      {/* Progress Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Your Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressBar
            value={header?.current_week ?? 1}
            max={header?.total_weeks ?? 1}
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
      {currentTask && (currentTask.status === "open" ||
        currentTask.status === "rejected") && (
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                Current Task
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TaskCard task={mapTaskForCard(currentTask)} />
            </CardContent>
          </Card>
        )}

      {/* All Tasks */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          All Tasks
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task: any) => (
            <TaskCard key={task.student_task_id} task={mapTaskForCard(task)} />
          ))}
        </div>
      </div>
    </div>
  );
}
