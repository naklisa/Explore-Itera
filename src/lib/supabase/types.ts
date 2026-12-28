export const ITERA_STUDENT_DOMAIN = "@student.itera.ac.id";
export const KATING_ASSETS_BUCKET = "kating-assets";
export const MAX_UPLOAD_BYTES = 1 * 1024 * 1024; // 1 MB

export interface SchoolRecord {
  id: string;
  name: string;
  city: string | null;
  logo_url: string | null;
  created_at?: string;
}

export interface KatingProfileRecord {
  id: string;
  email: string;
  full_name: string;
  school_id: string;
  prodi_id: string;
  angkatan: number;
  tagline: string;
  whatsapp: string | null;
  instagram: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface KatingProfileWithSchool extends KatingProfileRecord {
  school: SchoolRecord | null;
}

export type PublicKatingProfileRecord = Omit<KatingProfileRecord, "email">;

export interface PublicKatingProfileWithSchool
  extends PublicKatingProfileRecord {
  school: SchoolRecord | null;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && key);
}

export function isIteraStudentEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase().endsWith(ITERA_STUDENT_DOMAIN);
}

export function normalizeSchool(
  raw: SchoolRecord | SchoolRecord[] | null | undefined
): SchoolRecord | null {
  if (!raw) return null;
  if (Array.isArray(raw)) return raw[0] ?? null;
  return raw;
}

/**
 * Normalisasi nomor WA Indonesia ke format internasional `628...` (tanpa `+` atau spasi).
 */
export function normalizeWhatsAppNumber(raw?: string | null): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Normalisasi handle/URL Instagram menjadi `{ handle: "@username", url: "https://instagram.com/username" }`.
 */
export function normalizeInstagramHandle(
  raw?: string | null
): { handle: string; url: string } | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@+/, "")
    .split(/[/?#]/)[0]
    ?.trim();

  if (!cleaned) return null;
  return {
    handle: `@${cleaned}`,
    url: `https://instagram.com/${cleaned}`,
  };
}

export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "KT";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

export function slugifyFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "asset"
  );
}
