import type { Metadata } from "next";
import { getAdminSession } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/types";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin Explore ITERA",
  description: "Panel khusus pengelola dan Super Admin Explore ITERA 2027.",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();
  const session = await getAdminSession();

  if (session.status !== "authorized" || !session.user || !session.role) {
    return (
      <AdminAuthGate
        status={session.status === "forbidden" ? "forbidden" : "unauthenticated"}
        email={session.user?.email ?? null}
        supabaseConfigured={supabaseConfigured}
        superAdminConfigured={session.superAdminConfigured}
        authError={params.error ?? null}
      />
    );
  }

  return (
    <AdminDashboardClient
      user={session.user}
      role={session.role}
      serviceConfigured={session.serviceConfigured}
    />
  );
}
