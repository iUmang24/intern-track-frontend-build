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
import { useRequireAuth } from "@/lib/useRequireAuth";
import { startPayment } from "@/lib/razorpay";
import { toast } from "sonner";

export default function DashboardPage() {
  const { user, authReady, accessToken, refreshUser } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const [coupon, setCoupon] = useState("");
  const [pricing, setPricing] = useState<{
    originalAmount: number;
    baseAmount: number;
    gstAmount: number;
    discountAmount: number;
    finalAmount: number;
  } | null>(null);

  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const { canRender } = useRequireAuth();

  if (!canRender) return null;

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

  const fetchBasePricing = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payments/preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          plan: activePlan,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        hardLogout();
        return;
      }

      const json = await res.json();
      if (json.success) {
        setPricing(json.data);
      }
    } catch (err) {
      console.error("Failed to load pricing", err);
    }
  };

   const header = dashboardData?.header;
    const activePlan =
  !user?.training_paid && header?.current_week >= 2
    ? "training"
    : user?.training_paid && !user?.certificate_paid
      ? "certificate"
      : null;

  useEffect(() => {
    if (!authReady || !user || !accessToken) return;

    fetchDashboard();
  }, [authReady, user, accessToken]);

  useEffect(() => {
  if (!accessToken || !dashboardData) return;
  if (!activePlan) return;

  fetchBasePricing();
}, [accessToken, dashboardData, activePlan]);

  // ⛔ wait until auth system finishes checking session
  if (!authReady) return null;
  if (loading) return <div className="text-center p-6">Loading dashboard...</div>;

  // ⛔ auth resolved but user not logged in
  // redirect is handled by app/dashboard/layout.tsx
  if (!user) return null;

  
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

  // 🔹 APPLY COUPON (PRICE PREVIEW ONLY)
  const applyCoupon = async () => {
    if (!coupon.trim()) {
      toast.error("Enter a coupon code");
      return;
    }

    try {

      setApplyingCoupon(true);

      const res = await fetch(`${API_BASE_URL}/payments/preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          plan: activePlan,
          coupon_code: coupon.trim(),
        }),
      });

      if (res.status === 401 || res.status === 403) {
        hardLogout();
        return;
      }

      const json = await res.json();

      if (!json.success) {
        toast.error(json.message);
        return;
      }

      setPricing({
        originalAmount: json.data.originalAmount,
        baseAmount: json.data.baseAmount,
        gstAmount: json.data.gstAmount,
        discountAmount: json.data.discountAmount,
        finalAmount: json.data.finalAmount,
      });

      toast.success("Coupon applied");
    } catch {
      toast.error("Failed to apply coupon");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleTrainingPayment = async () => {
    try {
      setPaying(true);
      await startPayment("training", accessToken!, coupon || undefined);

      toast.success("Training unlocked");

      await refreshUser();      // ✅ UPDATE AUTH USER
      await fetchDashboard();   // ✅ UPDATE DASHBOARD DATA
      await fetchBasePricing();

    } catch (err: any) {
      if (err.message === "SESSION_EXPIRED") return;
      if (err.message === "PAYMENT_CANCELLED") {
        toast.info("Payment cancelled");
        return;
      }
      toast.error(err.message || "Payment failed");
    } finally {
      setPaying(false); // 🔄 STOP LOADING
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
          Welcome, {user.full_name}!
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

      {/* 🔒 TRAINING PAYMENT BLOCK */}
      {!user.training_paid && header?.current_week >= 2 && (
        <Card className="border-warning/30 bg-warning/5">
          <CardHeader>
            <CardTitle className="text-warning">
              Unlock Full Training
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            {/* INFO */}
            <p className="text-sm text-muted-foreground">
              Week 1 is free. Unlock weeks 2–8 with one-time payment.
            </p>

            {/* PRICE BREAKDOWN */}
            {pricing && (
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Original Price</span>
                  <span>₹{pricing.originalAmount.toFixed(2)}</span>
                </div>

                {pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Discount</span>
                    <span>-₹{pricing.discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{pricing.baseAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>GST (18%)</span>
                  <span>₹{pricing.gstAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between font-semibold border-t pt-1">
                  <span>Total Payable</span>
                  <span>₹{pricing.finalAmount.toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* COUPON */}
            <div className="flex gap-2">
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon code"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
              <button
                onClick={applyCoupon}
                disabled={applyingCoupon}
                className="px-3 py-2 border rounded-md text-sm"
              >
                {applyingCoupon ? "Applying..." : "Apply"}
              </button>
            </div>


            {/* PAY BUTTON */}
            <div className="flex justify-end">
              <button
                onClick={handleTrainingPayment}
                disabled={paying || applyingCoupon || !pricing}
                className={`
            px-5 py-2 rounded-md font-medium flex items-center gap-2
            ${paying
                    ? "bg-warning/60 cursor-not-allowed"
                    : "bg-warning text-warning-foreground"}
          `}
              >
                {paying && (
                  <span className="h-4 w-4 rounded-full border-2 border-white/60 border-t-transparent animate-spin" />
                )}
                {paying
                  ? "Opening payment..."
                  : pricing
                    ? `Pay ₹${pricing.finalAmount.toFixed(2)}`
                    : "Loading price..."
                }

              </button>
            </div>

            {/* FOOTER NOTE */}
            <p className="text-xs text-muted-foreground">
              * Invoice will be available after payment.
            </p>
          </CardContent>
        </Card>
      )}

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

      {/* 🎓 CERTIFICATE PAYMENT */}
      {header?.current_week === header?.total_weeks &&
        user.training_paid &&
        !user.certificate_paid && (
          <Card className="border-success/30 bg-success/5">
            <CardHeader>
              <CardTitle className="text-success">
                Get Your Certificate
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Pay ₹500 to download your internship certificate.
              </p>

              <button
                onClick={async () => {
                  try {
                    await startPayment("certificate", accessToken!);
                    toast.success("Certificate unlocked 🎓");
                    window.location.reload();
                  } catch (err: any) {
                    if (err.message === "SESSION_EXPIRED") return;
                    if (err.message === "PAYMENT_CANCELLED") {
                      toast.info("Payment cancelled");
                      return;
                    }

                    toast.error(err.message || "Payment failed");
                  }
                }}
                className="px-4 py-2 rounded-md bg-success text-success-foreground font-medium"
              >
                Pay ₹500
              </button>
            </CardContent>
          </Card>
        )}

    </div>


  );
}


