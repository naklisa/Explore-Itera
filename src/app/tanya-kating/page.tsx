import type { Metadata } from "next";
import { TanyaKatingSection } from "@/components/TanyaKatingSection";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  isSupabaseConfigured,
  normalizeSchool,
  type PublicKatingProfileRecord,
  type PublicKatingProfileWithSchool,
  type SchoolRecord,
} from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type RawPublicKatingRow = PublicKatingProfileRecord & {
  school: SchoolRecord | SchoolRecord[] | null;
};

export const metadata: Metadata = {
  title: "Direktori Kating per Asal Sekolah & Tanya Kakak Tingkat",
  description:
    "Temukan kakak tingkat ITERA dari asal SMA/MA/SMK-mu, hubungi via WhatsApp atau Instagram, serta akses kanal resmi panitia & portal ITERA.",
};

export default async function TanyaKatingPage() {
  const configured = isSupabaseConfigured();
  let profiles: PublicKatingProfileWithSchool[] = [];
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
              "id, full_name, school_id, prodi_id, angkatan, tagline, whatsapp, instagram, avatar_url, is_active, created_at, updated_at, school:schools(id, name, city, logo_url)"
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
          const rows = profilesRes.data as RawPublicKatingRow[];
          profiles = rows.map((row: RawPublicKatingRow) => ({
            ...row,
            school: normalizeSchool(row.school),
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
