import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isAdminServiceConfigured,
} from "@/lib/supabase/server";
import {
  KATING_ASSETS_BUCKET,
  isIteraStudentEmail,
} from "@/lib/supabase/types";

export type AdminRole = "super_admin" | "admin" | "moderator";

export interface AdminUserIdentity {
  id: string;
  email: string;
  name: string;
}

export interface AdminSessionResult {
  status: "unauthenticated" | "forbidden" | "authorized";
  user: AdminUserIdentity | null;
  role: AdminRole | null;
  superAdminConfigured: boolean;
  serviceConfigured: boolean;
}

/**
 * Mengambil daftar email Super Admin dari environment variable server `SUPER_ADMIN_EMAIL`.
 * Mendukung satu email maupun beberapa email yang dipisahkan koma.
 */
export function getSuperAdminEmails(): string[] {
  const raw = process.env.SUPER_ADMIN_EMAIL?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => isIteraStudentEmail(item));
}

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return getSuperAdminEmails().includes(normalized);
}

/**
 * Verifikasi sesi admin secara ketat di sisi server (Server Component & Route Handler).
 */
export async function getAdminSession(): Promise<AdminSessionResult> {
  const superAdminEmails = getSuperAdminEmails();
  const superAdminConfigured = superAdminEmails.length > 0;
  const serviceConfigured = isAdminServiceConfigured();

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      status: "unauthenticated",
      user: null,
      role: null,
      superAdminConfigured,
      serviceConfigured,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return {
      status: "unauthenticated",
      user: null,
      role: null,
      superAdminConfigured,
      serviceConfigured,
    };
  }

  const email = user.email.trim().toLowerCase();
  const name =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name
        : email.split("@")[0] || "Admin ITERA";

  const identity: AdminUserIdentity = {
    id: user.id,
    email,
    name,
  };

  if (!isIteraStudentEmail(email)) {
    return {
      status: "forbidden",
      user: identity,
      role: null,
      superAdminConfigured,
      serviceConfigured,
    };
  }

  // Lapis 1: Super Admin utama dari environment variable server (tidak bisa dicopot via DB)
  if (superAdminEmails.includes(email)) {
    return {
      status: "authorized",
      user: identity,
      role: "super_admin",
      superAdminConfigured,
      serviceConfigured,
    };
  }

  // Lapis 2: Co-Admin / Moderator dari tabel `public.admin_users`
  const adminClient = createAdminSupabaseClient();
  if (adminClient) {
    try {
      const { data } = await adminClient
        .from("admin_users")
        .select("role")
        .eq("email", email)
        .maybeSingle();

      if (data && (data.role === "admin" || data.role === "moderator")) {
        return {
          status: "authorized",
          user: identity,
          role: data.role,
          superAdminConfigured,
          serviceConfigured,
        };
      }
    } catch {
      // Tabel admin_users mungkin belum dibuat — fallback aman ke forbidden
    }
  }

  return {
    status: "forbidden",
    user: identity,
    role: null,
    superAdminConfigured,
    serviceConfigured,
  };
}

export function canModerateMessages(role: AdminRole | null): boolean {
  return role === "super_admin" || role === "admin" || role === "moderator";
}

export function canManageKatingAndSchools(role: AdminRole | null): boolean {
  return role === "super_admin" || role === "admin";
}

export function canManageSiteSettings(role: AdminRole | null): boolean {
  return role === "super_admin" || role === "admin";
}

export function canManageAdmins(role: AdminRole | null): boolean {
  return role === "super_admin";
}

export function getRoleLabel(role: AdminRole): string {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin Penuh";
  return "Moderator Mading";
}

/**
 * Ekstrak path objek Storage dari URL publik Supabase agar file lama ikut dibersihkan saat hapus profil/sekolah.
 */
export function extractStoragePathFromPublicUrl(
  publicUrl?: string | null
): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${KATING_ASSETS_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = publicUrl.slice(idx + marker.length).split("?")[0]?.trim();
  return rawPath ? decodeURIComponent(rawPath) : null;
}

/**
 * Mengembalikan tanggal hari ini (atau offset hari mundur) dalam zona waktu WIB (`Asia/Jakarta`) format `YYYY-MM-DD`.
 */
export function getJakartaDateString(daysAgo = 0): string {
  const targetMs = Date.now() - daysAgo * 24 * 60 * 60 * 1000;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(targetMs));
}
