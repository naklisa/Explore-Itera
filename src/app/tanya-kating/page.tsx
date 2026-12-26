import type { Metadata } from "next";
import { TanyaKatingSection } from "@/components/TanyaKatingSection";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  isSupabaseConfigured,
  normalizeSchool,
  type KatingProfileWithSchool,
  type SchoolRecord,
} from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Direktori Kating per Asal Sekolah & Tanya Kakak Tingkat",
  description:
    "Temukan kakak tingkat ITERA dari asal SMA/MA/SMK-mu, hubungi via WhatsApp atau Instagram, serta akses kanal resmi panitia & portal ITERA.",
};

export default async function TanyaKatingPage() {
  const configured = isSupabaseConfigured();
  let profiles: KatingProfileWithSchool[] = [];
  let schools: SchoolRecord[] = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const [profilesRes, schoolsRes] = await Promise.all([
          supabase
            .from("kating_profiles")
            .select(
              "id, email, full_name, school_id, prodi_id, angkatan, tagline, whatsapp, instagram, avatar_url, is_active, created_at, updated_at, school:schools(id, name, city, logo_url)"
            )
            .eq("is_active", true)
            .order("updated_at", { ascending: false }),
          supabase
            .from("schools")
            .select("id, name, city, logo_url, created_at")
            .order("name", { ascending: true }),
        ]);

        if (profilesRes.error) {
          loadError = profilesRes.error.message;
        } else if (profilesRes.data) {
          profiles = profilesRes.data.map((row) => ({
            ...row,
            school: normalizeSchool(
              row.school as SchoolRecord | SchoolRecord[] | null
            ),
          }));
        }

        if (!schoolsRes.error && schoolsRes.data) {
          schools = schoolsRes.data as SchoolRecord[];
        }
      }
    } catch {
      loadError = "Koneksi ke database sedang terganggu. Coba muat ulang beberapa saat lagi.";
    }
  }

  return (
    <TanyaKatingSection
      initialProfiles={profiles}
      initialSchools={schools}
      isSupabaseConfigured={configured}
      loadError={loadError}
    />
  );
}
