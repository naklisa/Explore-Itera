import { createPublicServerSupabaseClient } from "@/lib/supabase/server";
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettingsRow,
  type SiteSettings,
} from "@/lib/siteSettings";

/**
 * Mengambil konfigurasi situs publik untuk halaman ISR (`/` & `/tanya-kating`),
 * `/daftar-kating`, dan Route Handler server.
 * Fallback aman ke `DEFAULT_SITE_SETTINGS` jika tabel belum dibuat di Supabase.
 */
export async function getPublicSiteSettings(): Promise<SiteSettings> {
  const supabase = createPublicServerSupabaseClient();
  if (!supabase) return { ...DEFAULT_SITE_SETTINGS };

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select(
        "maba_group_enabled, maba_group_url, maba_group_disabled_label, mading_enabled, kating_registration_enabled, expo_announcement, updated_at, updated_by"
      )
      .eq("id", "main")
      .maybeSingle();

    if (error || !data) {
      return { ...DEFAULT_SITE_SETTINGS };
    }

    return normalizeSiteSettingsRow(data as Partial<SiteSettings>);
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}
