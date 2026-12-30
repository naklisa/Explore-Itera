import { SITE_CONFIG } from "@/data/config";

export interface SiteSettings {
  maba_group_enabled: boolean;
  maba_group_url: string;
  maba_group_disabled_label: string;
  mading_enabled: boolean;
  kating_registration_enabled: boolean;
  expo_announcement: string;
  updated_at?: string | null;
  updated_by?: string | null;
}

const DEFAULT_MABA_URL = SITE_CONFIG.tanyaKating.mabaGroupUrl;
const DEFAULT_MABA_ENABLED =
  Boolean(DEFAULT_MABA_URL) && !DEFAULT_MABA_URL.includes("GANTI_DENGAN");

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  maba_group_enabled: DEFAULT_MABA_ENABLED,
  maba_group_url: DEFAULT_MABA_URL,
  maba_group_disabled_label: "Grup WA Belum Tersedia",
  mading_enabled: true,
  kating_registration_enabled: true,
  expo_announcement: "",
  updated_at: null,
  updated_by: null,
};

export function normalizeSiteSettingsRow(
  row: Partial<SiteSettings> | null | undefined
): SiteSettings {
  if (!row) return { ...DEFAULT_SITE_SETTINGS };
  return {
    maba_group_enabled:
      typeof row.maba_group_enabled === "boolean"
        ? row.maba_group_enabled
        : DEFAULT_SITE_SETTINGS.maba_group_enabled,
    maba_group_url:
      typeof row.maba_group_url === "string" && row.maba_group_url.trim()
        ? row.maba_group_url.trim()
        : DEFAULT_SITE_SETTINGS.maba_group_url,
    maba_group_disabled_label:
      typeof row.maba_group_disabled_label === "string" &&
      row.maba_group_disabled_label.trim()
        ? row.maba_group_disabled_label.trim()
        : DEFAULT_SITE_SETTINGS.maba_group_disabled_label,
    mading_enabled:
      typeof row.mading_enabled === "boolean"
        ? row.mading_enabled
        : DEFAULT_SITE_SETTINGS.mading_enabled,
    kating_registration_enabled:
      typeof row.kating_registration_enabled === "boolean"
        ? row.kating_registration_enabled
        : DEFAULT_SITE_SETTINGS.kating_registration_enabled,
    expo_announcement:
      typeof row.expo_announcement === "string"
        ? row.expo_announcement.trim()
        : "",
    updated_at: row.updated_at ?? null,
    updated_by: row.updated_by ?? null,
  };
}

export function isValidWhatsAppGroupUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes("GANTI_DENGAN")) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
