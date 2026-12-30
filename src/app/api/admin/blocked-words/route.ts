import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  canModerateMessages,
  getAdminSession,
} from "@/lib/supabase/admin";
import {
  DEFAULT_BLOCKED_WORDS,
  normalizeBlockedWord,
} from "@/lib/studentMessages";

const DEFAULT_WORDS_SET = new Set<string>(DEFAULT_BLOCKED_WORDS);

export async function GET() {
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

  const { data, error } = await adminClient
    .from("mading_blocked_words")
    .select("word, added_by, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json(
      {
        defaultWords: DEFAULT_BLOCKED_WORDS,
        customWords: [],
        tableMissing: true,
        warning:
          "Tabel mading_blocked_words belum ditemukan. Jalankan file SQL 20261230_mading_blocked_words.sql di Supabase.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      defaultWords: DEFAULT_BLOCKED_WORDS,
      customWords: data ?? [],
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
    !canModerateMessages(session.role)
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

  let body: { words?: string; word?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const rawInput =
    typeof body.words === "string"
      ? body.words
      : typeof body.word === "string"
        ? body.word
        : "";

  const parts = rawInput
    .split(/[,\n]+/)
    .map((item) => normalizeBlockedWord(item))
    .filter(Boolean);

  if (parts.length === 0) {
    return NextResponse.json(
      { error: "Ketik minimal satu kata atau frasa untuk diblokir." },
      { status: 400 }
    );
  }

  const uniqueValid: string[] = [];
  const skippedBuiltIn: string[] = [];
  const skippedInvalid: string[] = [];
  const seen = new Set<string>();

  for (const w of parts) {
    if (seen.has(w)) continue;
    seen.add(w);
    if (w.length < 2 || w.length > 40) {
      skippedInvalid.push(w);
      continue;
    }
    if (DEFAULT_WORDS_SET.has(w)) {
      skippedBuiltIn.push(w);
      continue;
    }
    uniqueValid.push(w);
  }

  if (uniqueValid.length === 0) {
    if (skippedBuiltIn.length > 0 && skippedInvalid.length === 0) {
      return NextResponse.json(
        {
          error: `Kata "${skippedBuiltIn.join(", ")}" sudah termasuk dalam daftar bawaan sistem.`,
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          "Kata/frasa harus sepanjang 2–40 karakter dan belum ada di daftar bawaan.",
      },
      { status: 400 }
    );
  }

  const rowsToInsert = uniqueValid.slice(0, 50).map((word) => ({
    word,
    added_by: session.user?.email ?? null,
  }));

  const { data, error } = await adminClient
    .from("mading_blocked_words")
    .upsert(rowsToInsert, { onConflict: "word" })
    .select("word, added_by, created_at");

  if (error) {
    return NextResponse.json(
      {
        error: `Gagal menyimpan kata terlarang: ${error.message}. Pastikan migrasi SQL 20261230_mading_blocked_words.sql sudah dijalankan.`,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      added: data ?? [],
      skippedBuiltIn,
    },
    { status: 201 }
  );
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

  let body: { word?: string };
  try {
    body = (await request.json()) as { word?: string };
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const word = typeof body.word === "string" ? normalizeBlockedWord(body.word) : "";
  if (!word) {
    return NextResponse.json({ error: "Kata wajib diisi." }, { status: 400 });
  }

  const { error } = await adminClient
    .from("mading_blocked_words")
    .delete()
    .eq("word", word);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
