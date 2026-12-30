import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  canManageAdmins,
  getAdminSession,
  getSuperAdminEmails,
  isSuperAdminEmail,
} from "@/lib/supabase/admin";
import { isIteraStudentEmail } from "@/lib/supabase/types";

export async function GET() {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canManageAdmins(session.role)) {
    return NextResponse.json(
      { error: "Khusus Super Admin." },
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
    .from("admin_users")
    .select("email, role, notes, added_by, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({
      superAdmins: getSuperAdminEmails(),
      coAdmins: [],
      tableMissing: true,
      warning:
        "Tabel admin_users belum ditemukan. Jalankan migrasi SQL admin di Supabase.",
    });
  }

  return NextResponse.json(
    {
      superAdmins: getSuperAdminEmails(),
      coAdmins: data ?? [],
      tableMissing: false,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (
    session.status !== "authorized" ||
    !session.user ||
    !canManageAdmins(session.role)
  ) {
    return NextResponse.json(
      { error: "Khusus Super Admin." },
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

  let body: { email?: string; role?: string; notes?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = body.role === "admin" ? "admin" : "moderator";
  const notes =
    typeof body.notes === "string" ? body.notes.trim().slice(0, 100) || null : null;

  if (!isIteraStudentEmail(email)) {
    return NextResponse.json(
      { error: "Email admin wajib menggunakan domain @student.itera.ac.id." },
      { status: 400 }
    );
  }

  if (isSuperAdminEmail(email)) {
    return NextResponse.json(
      { error: "Email ini sudah terdaftar sebagai Super Admin utama." },
      { status: 409 }
    );
  }

  const { data, error } = await adminClient
    .from("admin_users")
    .upsert(
      {
        email,
        role,
        notes,
        added_by: session.user.email,
      },
      { onConflict: "email" }
    )
    .select("email, role, notes, added_by, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canManageAdmins(session.role)) {
    return NextResponse.json(
      { error: "Khusus Super Admin." },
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

  let body: { email?: string; role?: string; notes?: string | null };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || isSuperAdminEmail(email)) {
    return NextResponse.json(
      { error: "Email admin tidak valid atau merupakan Super Admin utama." },
      { status: 400 }
    );
  }

  const role = body.role === "admin" ? "admin" : "moderator";
  const updatePayload: Record<string, unknown> = { role };
  if (body.notes !== undefined) {
    updatePayload.notes =
      typeof body.notes === "string" ? body.notes.trim().slice(0, 100) || null : null;
  }

  const { error } = await adminClient
    .from("admin_users")
    .update(updatePayload)
    .eq("email", email);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !canManageAdmins(session.role)) {
    return NextResponse.json(
      { error: "Khusus Super Admin." },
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

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) {
    return NextResponse.json({ error: "Email admin wajib diisi." }, { status: 400 });
  }
  if (isSuperAdminEmail(email)) {
    return NextResponse.json(
      { error: "Super Admin utama tidak dapat dicabut dari halaman web." },
      { status: 403 }
    );
  }

  const { error } = await adminClient
    .from("admin_users")
    .delete()
    .eq("email", email);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
