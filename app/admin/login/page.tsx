"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";



export default function AdminLoginPage() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    /* ================= VALIDATION ================= */

    const validate = () => {
        const e: Record<string, string> = {};

        if (!email.trim()) e.email = "Email is required";
        if (!password.trim()) e.password = "Password is required";

        setErrors(e);
        return Object.keys(e).length === 0;
    };

    /* ================= SUBMIT ================= */

    const submit = async () => {
        if (!validate()) return;

        setIsLoading(true);
        setErrors({});

        try {
            const res = await fetch(`${API_BASE_URL}/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, password }),
            });

            const json = await res.json();

            if (json.success) {
                localStorage.setItem("admin_access_token", json.data.accessToken);
                router.replace("/admin/dashboard");
            } else {
                setErrors({ form: json.message });
            }
        } catch {
            setErrors({ form: "Login failed. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    /* ================= UI ================= */

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="w-full max-w-sm rounded-lg border bg-card p-6 space-y-4">

                <h1 className="text-xl font-bold text-center">Admin Login</h1>

                {/* EMAIL */}
                <div>
                    <Input
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    {errors.email && (
                        <p className="text-xs text-destructive mt-1">{errors.email}</p>
                    )}
                </div>

                {/* PASSWORD */}
                <div>
                    <Input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {errors.password && (
                        <p className="text-xs text-destructive mt-1">{errors.password}</p>
                    )}
                </div>

                {/* FORM ERROR */}
                {errors.form && (
                    <p className="text-sm text-destructive text-center">
                        {errors.form}
                    </p>
                )}

                <Button
                    className="w-full"
                    onClick={submit}
                    disabled={isLoading}
                >
                    {isLoading ? "Logging in..." : "Login"}
                </Button>
            </div>
        </div>
    );
}
