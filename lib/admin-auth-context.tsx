"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/config";

type AdminAuthContextType = {
    admin: any;
    authReady: boolean;
    logout: () => void;
};

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
    const [admin, setAdmin] = useState<any>(null);
    const [authReady, setAuthReady] = useState(false);
    const router = useRouter(); // ✅ SAFE here

    useEffect(() => {
        const init = async () => {
            try {
                const token = localStorage.getItem("admin_access_token");

                const res = await fetch(`${API_BASE_URL}/admin/profile`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    credentials: "include",
                });

                if (!res.ok) throw new Error("Not logged in");

                const json = await res.json();
                if (json.success) setAdmin(json.data);
            } catch {
                setAdmin(null);
            } finally {
                setAuthReady(true);
            }
        };

        init();
    }, []);

    const logout = async () => {
        await fetch(`${API_BASE_URL}/admin/logout`, {
            method: "POST",
            credentials: "include",
        });

        setAdmin(null);              // ✅ clear state
        router.replace("/admin/login"); // ✅ NO reload
    };

    return (
        <AdminAuthContext.Provider value={{ admin, authReady, logout }}>
            {children}
        </AdminAuthContext.Provider>
    );
}

export const useAdminAuth = () => {
    const ctx = useContext(AdminAuthContext);
    if (!ctx) {
        throw new Error("useAdminAuth must be used inside AdminAuthProvider");
    }
    return ctx;
};
