import type { Metadata } from "next";
import { DaftarKatingClient } from "@/components/DaftarKatingClient";
import { getPublicSiteSettings } from "@/lib/siteSettingsServer";
import { getAdminSession } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  isIteraStudentEmail,
  isSupabaseConfigured,
  type KatingProfileRecord,
  type SchoolRecord,
} from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portal Pendaftaran Kakak Tingkat ITERA",
  description:
    "Portal mandiri khusus mahasiswa ITERA (@student.itera.ac.id) untuk membuat dan mengelola kartu profil Kakak Tingkat di direktori Tanya Kating.",
};

interface DaftarKatingPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function DaftarKatingPage({
  searchParams,
}: DaftarKatingPageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  let authError: string | null = params.error ?? null;
  let initialUser: { id: string; email: string; defaultName: string } | null =
    null;
  let initialProfile: KatingProfileRecord | null = null;
  let initialSchools: SchoolRecord[] = [];
  let registrationEnabled = true;
  let isAdminUser = false;

  if (configured) {
    try {
      const [supabase, siteSettings, adminSession] = await Promise.all([
        createServerSupabaseClient(),
        getPublicSiteSettings(),
        getAdminSession(),
      ]);

      registrationEnabled = siteSettings.kating_registration_enabled;
      isAdminUser = adminSession.status === "authorized";

      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          if (isIteraStudentEmail(user.email)) {
            const fullNameMeta =
              typeof user.user_metadata?.full_name === "string"
                ? user.user_metadata.full_name
                : typeof user.user_metadata?.name === "string"
                  ? user.user_metadata.name
                  : "";

            initialUser = {
              id: user.id,
              email: user.email ?? "",
              defaultName: fullNameMeta,
            };

            const [profileRes, schoolsRes] = await Promise.all([
              supabase
                .from("kating_profiles")
                .select(
                  "id, email, full_name, school_id, prodi_id, angkatan, tagline, whatsapp, instagram, avatar_url, is_active, created_at, updated_at"
                )
                .eq("id", user.id)
                .maybeSingle(),
              supabase
                .from("schools")
                .select("id, name, city, logo_url, created_at")
                .order("name", { ascending: true }),
            ]);

            if (!profileRes.error && profileRes.data) {
              initialProfile = profileRes.data as KatingProfileRecord;
            }
            if (!schoolsRes.error && schoolsRes.data) {
              initialSchools = schoolsRes.data as SchoolRecord[];
            }
          } else {
            // Double guard jika sesi non-ITERA sempat tersimpan
            await supabase.auth.signOut();
            authError = "invalid_domain";
          }
        }
      }
    } catch {
      // Graceful fallback saat jaringan Supabase tidak dapat dijangkau
    }
  }

  return (
    <DaftarKatingClient
      isConfigured={configured}
      initialUser={initialUser}
      initialProfile={initialProfile}
      initialSchools={initialSchools}
      authError={authError}
      registrationEnabled={registrationEnabled}
      isAdminUser={isAdminUser}
    />
  );
}
