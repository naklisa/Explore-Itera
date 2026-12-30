import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  canManageKatingAndSchools,
  extractStoragePathFromPublicUrl,
  getAdminSession,
} from "@/lib/supabase/admin";
import { KATING_ASSETS_BUCKET } from "@/lib/supabase/types";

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

  const [schoolsRes, profilesRes] = await Promise.all([
    adminClient
      .from("schools")
      .select("id, name, city, logo_url, created_at")
      .order("name", { ascending: true }),
    adminClient.from("kating_profiles").select("school_id"),
  ]);

  if (schoolsRes.error) {
    return NextResponse.json({ error: schoolsRes.error.message }, { status: 500 });
  }

  const countBySchool = new Map<string, number>();
  for (const row of profilesRes.data ?? []) {
    const sid = row.school_id as string | null;
    if (sid) {
      countBySchool.set(sid, (countBySchool.get(sid) ?? 0) + 1);
    }
  }

  const rows = (schoolsRes.data ?? []).map((school) => ({
    ...school,
    kating_count: countBySchool.get(school.id as string) ?? 0,
  }));

  return NextResponse.json(
    { data: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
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

  // Aksi khusus: Gabung (Merge) Sekolah Duplikat -> pindahkan semua kating lalu hapus sekolah duplikat
  if (body.action === "merge") {
    const sourceId =
      typeof body.sourceSchoolId === "string" ? body.sourceSchoolId.trim() : "";
    const targetId =
      typeof body.targetSchoolId === "string" ? body.targetSchoolId.trim() : "";

    if (!sourceId || !targetId || sourceId === targetId) {
      return NextResponse.json(
        { error: "Pilih dua sekolah berbeda untuk digabungkan." },
        { status: 400 }
      );
    }

    const { data: sourceRow } = await adminClient
      .from("schools")
      .select("id, logo_url")
      .eq("id", sourceId)
      .maybeSingle();

    const { error: moveErr } = await adminClient
      .from("kating_profiles")
      .update({ school_id: targetId, updated_at: new Date().toISOString() })
      .eq("school_id", sourceId);

    if (moveErr) {
      return NextResponse.json({ error: moveErr.message }, { status: 500 });
    }

    const { error: delErr } = await adminClient
      .from("schools")
      .delete()
      .eq("id", sourceId);

    if (delErr) {
      return NextResponse.json({ error: delErr.message }, { status: 500 });
    }

    const oldLogoPath = extractStoragePathFromPublicUrl(sourceRow?.logo_url);
    if (oldLogoPath) {
      await adminClient.storage.from(KATING_ASSETS_BUCKET).remove([oldLogoPath]);
    }

    revalidatePath("/tanya-kating");
    return NextResponse.json({ ok: true });
  }

  // Aksi normal: Edit nama / kota / logo sekolah
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const city =
    body.city === null
      ? null
      : typeof body.city === "string"
        ? body.city.trim() || null
        : undefined;

  if (!id || name.length < 3 || name.length > 100) {
    return NextResponse.json(
      { error: "Nama sekolah wajib diisi (3–100 karakter)." },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = { name };
  if (city !== undefined) {
    updatePayload.city = city;
  }
  if (body.clear_logo === true) {
    const { data: existing } = await adminClient
      .from("schools")
      .select("logo_url")
      .eq("id", id)
      .maybeSingle();
    const oldPath = extractStoragePathFromPublicUrl(existing?.logo_url);
    if (oldPath) {
      await adminClient.storage.from(KATING_ASSETS_BUCKET).remove([oldPath]);
    }
    updatePayload.logo_url = null;
  }

  const { error } = await adminClient
    .from("schools")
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
    return NextResponse.json({ error: "ID sekolah wajib diisi." }, { status: 400 });
  }

  const { count } = await adminClient
    .from("kating_profiles")
    .select("id", { count: "exact", head: true })
    .eq("school_id", id);

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        error: `Sekolah ini masih dipakai oleh ${count} profil kating. Gunakan fitur Gabung (Merge) Sekolah terlebih dahulu.`,
      },
      { status: 409 }
    );
  }

  const { data: existing } = await adminClient
    .from("schools")
    .select("logo_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await adminClient.from("schools").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const logoPath = extractStoragePathFromPublicUrl(existing?.logo_url);
  if (logoPath) {
    await adminClient.storage.from(KATING_ASSETS_BUCKET).remove([logoPath]);
  }

  revalidatePath("/tanya-kating");
  return NextResponse.json({ ok: true });
}
