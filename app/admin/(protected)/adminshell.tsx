"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth-context";
import { Button } from "@/components/ui/button";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { admin, authReady, logout } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (authReady && !admin) {
      router.replace("/admin/login");
    }
  }, [authReady, admin, router]);

  if (!authReady || !admin) return null;

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r p-4">
        <h2 className="font-bold mb-4">Admin Panel</h2>

        <Button className="w-full mb-2" onClick={() => router.push("/admin/dashboard")}>
          Dashboard
        </Button>

        <Button className="w-full mb-6" onClick={() => router.push("/admin/submissions")}>
          Submissions
        </Button>

        <Button variant="destructive" className="w-full" onClick={logout}>
          Logout
        </Button>
      </aside>

      <main className="flex-1 p-6 bg-muted/30">{children}</main>
    </div>
  );
}
