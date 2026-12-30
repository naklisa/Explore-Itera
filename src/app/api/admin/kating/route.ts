import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  canManageKatingAndSchools,
  extractStoragePathFromPublicUrl,
  getAdminSession,
} from "@/lib/supabase/admin";
import {
  KATING_ASSETS_BUCKET,
  normalizeSchool,
  type KatingProfileRecord,
  type SchoolRecord,
} from "@/lib/supabase/types";

type RawAdminKatingRow = KatingProfileRecord & {
  school: SchoolRecord | SchoolRecord[] | null;
};

export async function GET() {
  const session = await getAdminSession();
  if (
    session.status !== "authorized" ||
    !canManageKatingAndSchools(session.role)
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

  const { data, error } = await adminClient
    .from("kating_profiles")
    .select(
      "id, email, full_name, school_id, prodi_id, angkatan, tagline, whatsapp, instagram, avatar_url, is_active, created_at, updated_at, school:schools(id, name, city, logo_url)"
    )
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = ((data ?? []) as RawAdminKatingRow[]).map((row) => ({
    ...row,
    school: normalizeSchool(row.school),
  }));

  return NextResponse.json(
    { data: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (
    session.status !== "authorized" ||
    !canManageKatingAndSchools(session.role)
  ) {
    return NextResponse.json(
      { error: "Akses ditolak." },
      { status: session.status === "unauthenticated" ? 401 : 403 }
    );
  }

  let body: { action?: string } = {};
  try {
    body = (await request.json()) as { action?: string };
  } catch {
    // Allow empty body for revalidate
  }

  if (body.action === "revalidate") {
    revalidatePath("/tanya-kating");
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (
    session.status !== "authorized" ||
    !canManageKatingAndSchools(session.role)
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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "ID kating wajib diisi." }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof body.is_active === "boolean") {
    updatePayload.is_active = body.is_active;
  }
  if (typeof body.full_name === "string") {
    const trimmed = body.full_name.trim();
    if (trimmed.length < 2 || trimmed.length > 80) {
      return NextResponse.json(
        { error: "Nama lengkap harus antara 2–80 karakter." },
        { status: 400 }
      );
    }
    updatePayload.full_name = trimmed;
  }
  if (typeof body.school_id === "string" && body.school_id.trim()) {
    updatePayload.school_id = body.school_id.trim();
  }
  if (typeof body.prodi_id === "string" && body.prodi_id.trim()) {
    updatePayload.prodi_id = body.prodi_id.trim();
  }
  if (typeof body.angkatan === "number" && Number.isInteger(body.angkatan)) {
    if (body.angkatan < 2015 || body.angkatan > 2030) {
      return NextResponse.json(
        { error: "Tahun angkatan tidak valid." },
        { status: 400 }
      );
    }
    updatePayload.angkatan = body.angkatan;
  }
  if (typeof body.tagline === "string") {
    updatePayload.tagline = body.tagline.trim().slice(0, 180);
  }
  if (body.whatsapp === null || typeof body.whatsapp === "string") {
    const wa = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    updatePayload.whatsapp = wa || null;
  }
  if (body.instagram === null || typeof body.instagram === "string") {
    const ig = typeof body.instagram === "string" ? body.instagram.trim() : "";
    updatePayload.instagram = ig || null;
  }

  const { error } = await adminClient
    .from("kating_profiles")
    .update(updatePayload)
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/tanya-kating");
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (
    session.status !== "authorized" ||
    !canManageKatingAndSchools(session.role)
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

  let body: { id?: string };
  try {
    body = (await request.json()) as { id?: string };
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "ID kating wajib diisi." }, { status: 400 });
  }

  // Ambil avatar_url terlebih dahulu untuk membersihkan file lama di Storage
  const { data: existing } = await adminClient
    .from("kating_profiles")
    .select("avatar_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await adminClient
    .from("kating_profiles")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const avatarPath = extractStoragePathFromPublicUrl(existing?.avatar_url);
  if (avatarPath) {
    await adminClient.storage.from(KATING_ASSETS_BUCKET).remove([avatarPath]);
  }

  revalidatePath("/tanya-kating");
  return NextResponse.json({ ok: true });
}
