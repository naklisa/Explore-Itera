import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function getNormalizedSupabaseEnv(): { url: string; anonKey: string } | null {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !anonKey) {
    return null;
  }

  return {
    url: rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, ""),
    anonKey,
  };
}

/**
 * Mengecek apakah kunci server `SUPABASE_SERVICE_ROLE_KEY` sudah terpasang
 * untuk operasi khusus admin & analytics di sisi server.
 */
export function isAdminServiceConfigured(): boolean {
  const env = getNormalizedSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(env && serviceKey);
}

/**
 * Mengembalikan server Supabase client dengan hak `service_role` (KHUSUS SERVER).
 * Jangan pernah diekspos ke client component atau dikirim ke browser.
 */
export function createAdminSupabaseClient(): SupabaseClient | null {
  const env = getNormalizedSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceKey) return null;

  return createClient(env.url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Mengembalikan server Supabase client tanpa cookies untuk halaman publik
 * yang menggunakan ISR (`export const revalidate = ...`), atau `null` jika env belum diisi.
 */
export function createPublicServerSupabaseClient(): SupabaseClient | null {
  const env = getNormalizedSupabaseEnv();
  if (!env) return null;

  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Mengembalikan server Supabase client berbasis cookies Next.js App Router,
 * atau `null` jika env Supabase belum diisi.
 */
export async function createServerSupabaseClient(): Promise<SupabaseClient | null> {
  const env = getNormalizedSupabaseEnv();
  if (!env) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Dipanggil dari Server Component read-only — aman diabaikan.
        }
      },
    },
  });
}
