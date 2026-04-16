"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/config";
import {
  Clock,
  CheckCircle,
  XCircle,
  Users,
} from "lucide-react";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubmissions = async () => {
      const token = localStorage.getItem("admin_access_token");


      const res = await fetch(`${API_BASE_URL}/admin/submissions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include", // only for refresh cookie
      });

      if (res.status === 401) {
        // try refresh once
        const refresh = await fetch(`${API_BASE_URL}/admin/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (!refresh.ok) {
          localStorage.removeItem("admin_access_token");
          window.location.href = "/admin/login";
          return;
        }

        const json = await refresh.json();
        setToken(localStorage.getItem("admin_access_token"));
        return fetchSubmissions(); // retry
      }

      const json = await res.json();
      setData({
        submissions: json.data,
        stats: {
          total: json.data.length,
          pending: json.data.length,
          approved: 0,
          rejected: 0,
        },
      });
      setLoading(false);
    };

    fetchSubmissions();
  }, []);

  if (loading) {
    return <div className="p-6 text-center">Loading admin dashboard...</div>;
  }

  const stats = [
    {
      label: "Pending Reviews",
      value: data?.stats?.pending ?? 0,
      icon: Clock,
      color: "text-warning",
    },
    {
      label: "Approved",
      value: data?.stats?.approved ?? 0,
      icon: CheckCircle,
      color: "text-success",
    },
    {
      label: "Rejected",
      value: data?.stats?.rejected ?? 0,
      icon: XCircle,
      color: "text-destructive",
    },
    {
      label: "Total Submissions",
      value: data?.stats?.total ?? 0,
      icon: Users,
      color: "text-primary",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Review final submissions and manage approvals
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Submissions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          Final Week Submissions
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.submissions?.map((s: any) => (
            <Card key={s.student_task_id}>
              <CardHeader>
                <CardTitle className="text-sm">
                  {s.full_name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Project: {s.project_title}
                </p>
                <p className="text-xs">
                  Week {s.week_number}
                </p>
                <p className="text-xs text-muted-foreground">
                  Submitted at: {new Date(s.submitted_at).toLocaleString()}
                </p>


                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() =>
                      fetch(`${API_BASE_URL}/admin/submissions/${s.student_task_id}/approve`, {
                        method: "POST",
                        headers: {
                          Authorization: `Bearer ${token}`,
                          "Content-Type": "application/json",
                        },
                        credentials: "include",
                      }).then(() => location.reload())
                    }
                  >
                    Approve
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    className="w-full"
                    onClick={() =>
                      fetch(`${API_BASE_URL}/admin/submissions/${s.student_task_id}/reject`, {
                        method: "POST",
                        credentials: "include",
                      }).then(() => location.reload())
                    }
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

    </div>
  );
}
