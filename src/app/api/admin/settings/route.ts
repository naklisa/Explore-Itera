import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  canManageSiteSettings,
  getAdminSession,
} from "@/lib/supabase/admin";
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettingsRow,
  type SiteSettings,
} from "@/lib/siteSettings";

export async function GET() {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canManageSiteSettings(session.role)) {
    return NextResponse.json(
      { error: "Akses ditolak." },
      { status: session.status === "unauthenticated" ? 401 : 403 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const { data, error } = await adminClient
    .from("site_settings")
    .select(
      "maba_group_enabled, maba_group_url, maba_group_disabled_label, mading_enabled, kating_registration_enabled, expo_announcement, updated_at, updated_by"
    )
    .eq("id", "main")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      {
        data: DEFAULT_SITE_SETTINGS,
        tableMissing: true,
        warning:
          "Tabel site_settings belum ditemukan. Jalankan migrasi SQL admin terlebih dahulu.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      data: normalizeSiteSettingsRow(data as Partial<SiteSettings> | null),
      tableMissing: false,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (
    session.status !== "authorized" ||
    !session.user ||
    !canManageSiteSettings(session.role)
  ) {
    return NextResponse.json(
      { error: "Akses ditolak." },
      { status: session.status === "unauthenticated" ? 401 : 403 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 }
    );
  }

  let body: Partial<SiteSettings>;
  try {
    body = (await request.json()) as Partial<SiteSettings>;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const mabaEnabled = Boolean(body.maba_group_enabled);
  const mabaUrl =
    typeof body.maba_group_url === "string"
      ? body.maba_group_url.trim()
      : DEFAULT_SITE_SETTINGS.maba_group_url;
  const disabledLabel =
    typeof body.maba_group_disabled_label === "string" &&
    body.maba_group_disabled_label.trim()
      ? body.maba_group_disabled_label.trim().slice(0, 60)
      : DEFAULT_SITE_SETTINGS.maba_group_disabled_label;
  const madingEnabled =
    typeof body.mading_enabled === "boolean" ? body.mading_enabled : true;
  const katingRegEnabled =
    typeof body.kating_registration_enabled === "boolean"
      ? body.kating_registration_enabled
      : true;
  const announcement =
    typeof body.expo_announcement === "string"
      ? body.expo_announcement.trim().slice(0, 180)
      : "";

  if (mabaEnabled) {
    try {
      const parsed = new URL(mabaUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return NextResponse.json(
          { error: "Link Grup WA harus diawali https:// saat diaktifkan." },
          { status: 400 }
        );
      }
    } catch {
      return NextResponse.json(
        {
          error:
            "Link Grup WA tidak valid. Masukkan URL lengkap (contoh: https://chat.whatsapp.com/...) atau matikan toggle-nya dulu.",
        },
        { status: 400 }
      );
    }
  }

  if (disabledLabel.length < 3) {
    return NextResponse.json(
      { error: "Label saat Grup WA nonaktif minimal 3 karakter." },
      { status: 400 }
    );
  }

  const payload = {
    id: "main",
    maba_group_enabled: mabaEnabled,
    maba_group_url: mabaUrl || DEFAULT_SITE_SETTINGS.maba_group_url,
    maba_group_disabled_label: disabledLabel,
    mading_enabled: madingEnabled,
    kating_registration_enabled: katingRegEnabled,
    expo_announcement: announcement || null,
    updated_at: new Date().toISOString(),
    updated_by: session.user.email,
  };

  const { data, error } = await adminClient
    .from("site_settings")
    .upsert(payload, { onConflict: "id" })
    .select(
      "maba_group_enabled, maba_group_url, maba_group_disabled_label, mading_enabled, kating_registration_enabled, expo_announcement, updated_at, updated_by"
    )
    .single();

  if (error) {
    return NextResponse.json(
      {
        error: `Gagal menyimpan pengaturan: ${error.message}. Pastikan migrasi SQL sudah dijalankan di Supabase.`,
      },
      { status: 500 }
    );
  }

  // Segarkan cache publik seketika agar perubahan langsung live
  revalidatePath("/");
  revalidatePath("/tanya-kating");
  revalidatePath("/daftar-kating");

  return NextResponse.json({
    ok: true,
    data: normalizeSiteSettingsRow(data as Partial<SiteSettings>),
  });
}
