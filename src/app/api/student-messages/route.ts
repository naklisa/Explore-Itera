import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  formatCooldownLabel,
  STUDENT_MSG_COOLDOWN_MS,
  validateStudentMessageInput,
} from "@/lib/studentMessages";

const MAX_RATE_LIMIT_ENTRIES = 5_000;
const ipCooldownMap = new Map<string, number>();

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function pruneExpiredCooldowns(nowMs: number): void {
  for (const [ip, expiresAt] of ipCooldownMap.entries()) {
    if (expiresAt <= nowMs) {
      ipCooldownMap.delete(ip);
    }
  }
  // Pengaman batas ukuran memori pada traffic padat
  if (ipCooldownMap.size > MAX_RATE_LIMIT_ENTRIES) {
    const excess = ipCooldownMap.size - MAX_RATE_LIMIT_ENTRIES;
    let removed = 0;
    for (const key of ipCooldownMap.keys()) {
      ipCooldownMap.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export async function POST(request: NextRequest) {
  const nowMs = Date.now();
  pruneExpiredCooldowns(nowMs);

  const clientIp = getClientIp(request);
  const cooldownUntil = ipCooldownMap.get(clientIp);
  if (cooldownUntil && cooldownUntil > nowMs) {
    const retryAfterSec = Math.max(1, Math.ceil((cooldownUntil - nowMs) / 1000));
    return NextResponse.json(
      {
        error: `Tunggu ${formatCooldownLabel(retryAfterSec)} lagi sebelum mengirim pesan berikutnya.`,
        retryAfterSec,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSec),
        },
      }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Payload permintaan tidak valid." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Data JSON tidak dapat dibaca." },
      { status: 400 }
    );
  }

  const validation = validateStudentMessageInput({
    author_name: body.author_name,
    school_or_target: body.school_or_target,
    message: body.message,
  });

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Fitur papan pesan sedang belum terhubung ke database Supabase.",
      },
      { status: 503 }
    );
  }

  try {
    const { data, error } = await supabase
      .from("student_messages")
      .insert({
        author_name: validation.value.author_name,
        school_or_target: validation.value.school_or_target,
        message: validation.value.message,
        is_visible: true,
      })
      .select("id, author_name, school_or_target, message, created_at")
      .single();

    if (error) {
      const isConstraintError = error.code === "23514" || error.code === "22001";
      return NextResponse.json(
        {
          error: isConstraintError
            ? "Isi pesan tidak memenuhi ketentuan panjang atau format yang diperbolehkan."
            : "Gagal mengirim pesan saat ini. Pastikan tabel papan pesan di Supabase sudah aktif.",
        },
        { status: isConstraintError ? 400 : 500 }
      );
    }

    ipCooldownMap.set(clientIp, Date.now() + STUDENT_MSG_COOLDOWN_MS);
    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi gangguan server saat menyimpan pesan. Coba lagi nanti." },
      { status: 500 }
    );
  }
}
