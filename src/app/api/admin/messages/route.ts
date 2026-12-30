import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  canModerateMessages,
  getAdminSession,
} from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canModerateMessages(session.role)) {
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

  const filter = request.nextUrl.searchParams.get("filter") ?? "all";
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

  let query = adminClient
    .from("student_messages")
    .select("id, author_name, school_or_target, message, is_visible, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (filter === "visible") {
    query = query.eq("is_visible", true);
  } else if (filter === "hidden") {
    query = query.eq("is_visible", false);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []).filter((row) => {
    if (!q) return true;
    return (
      String(row.author_name ?? "").toLowerCase().includes(q) ||
      String(row.school_or_target ?? "").toLowerCase().includes(q) ||
      String(row.message ?? "").toLowerCase().includes(q)
    );
  });

  return NextResponse.json(
    { data: rows },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canModerateMessages(session.role)) {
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

  let body: { id?: string; ids?: string[]; is_visible?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const targetIds = Array.isArray(body.ids)
    ? body.ids.filter((x): x is string => typeof x === "string" && x.length > 0)
    : typeof body.id === "string" && body.id.length > 0
      ? [body.id]
      : [];

  if (targetIds.length === 0 || typeof body.is_visible !== "boolean") {
    return NextResponse.json(
      { error: "ID pesan dan status is_visible wajib diisi." },
      { status: 400 }
    );
  }

  const { error } = await adminClient
    .from("student_messages")
    .update({ is_visible: body.is_visible })
    .in("id", targetIds);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true, updatedCount: targetIds.length });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canModerateMessages(session.role)) {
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

  let body: { id?: string; ids?: string[] };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const targetIds = Array.isArray(body.ids)
    ? body.ids.filter((x): x is string => typeof x === "string" && x.length > 0)
    : typeof body.id === "string" && body.id.length > 0
      ? [body.id]
      : [];

  if (targetIds.length === 0) {
    return NextResponse.json(
      { error: "ID pesan wajib diisi untuk penghapusan permanen." },
      { status: 400 }
    );
  }

  const { error } = await adminClient
    .from("student_messages")
    .delete()
    .in("id", targetIds);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true, deletedCount: targetIds.length });
}
