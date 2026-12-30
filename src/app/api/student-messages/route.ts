import { NextResponse, type NextRequest } from "next/server";
import { getPublicSiteSettings } from "@/lib/siteSettingsServer";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import {
  formatCooldownLabel,
  STUDENT_MSG_COOLDOWN_MS,
  validateStudentMessageInput,
} from "@/lib/studentMessages";

async function fetchDynamicBlockedWords(): Promise<string[]> {
  const adminClient = createAdminSupabaseClient();
  if (!adminClient) return [];
  try {
    const { data, error } = await adminClient
      .from("mading_blocked_words")
      .select("word")
      .limit(500);
    if (error || !data) return [];
    return data
      .map((row) => (typeof row.word === "string" ? row.word : ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

// Lapis 1: Cooldown per perangkat via HttpOnly cookie (5 menit) agar siswa di Wi-Fi sekolah yang sama tidak saling blokir
const DEVICE_COOLDOWN_COOKIE = "explore_itera_wall_cd";
const DEVICE_COOLDOWN_MAX_AGE_SEC = Math.ceil(STUDENT_MSG_COOLDOWN_MS / 1000);

// Lapis 2: Sliding window per IP (maks. 10 pesan per 60 detik per IP) untuk menahan burst spam dari 1 jaringan
const IP_WINDOW_MS = 60 * 1000;
const IP_MAX_REQUESTS_PER_WINDOW = 10;
const MAX_RATE_LIMIT_ENTRIES = 5_000;
const ipRequestTimestampsMap = new Map<string, number[]>();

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

function pruneExpiredIpWindows(nowMs: number): void {
  const cutoff = nowMs - IP_WINDOW_MS;
  for (const [ip, timestamps] of ipRequestTimestampsMap.entries()) {
    const active = timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      ipRequestTimestampsMap.delete(ip);
    } else if (active.length !== timestamps.length) {
      ipRequestTimestampsMap.set(ip, active);
    }
  }

  // Pengaman batas ukuran memori Map pada traffic padat
  if (ipRequestTimestampsMap.size > MAX_RATE_LIMIT_ENTRIES) {
    const excess = ipRequestTimestampsMap.size - MAX_RATE_LIMIT_ENTRIES;
    let removed = 0;
    for (const key of ipRequestTimestampsMap.keys()) {
      ipRequestTimestampsMap.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export async function POST(request: NextRequest) {
  const siteSettings = await getPublicSiteSettings();
  if (!siteSettings.mading_enabled) {
    return NextResponse.json(
      {
        error:
          "Pengiriman pesan mading sedang ditutup sementara oleh panitia. Catatan yang sudah ada tetap dapat dibaca.",
      },
      { status: 403 }
    );
  }

  const nowMs = Date.now();
  pruneExpiredIpWindows(nowMs);

  // 1. Cek Lapis Per Perangkat (Cookie HttpOnly 5 menit)
  const rawDeviceCookie = request.cookies.get(DEVICE_COOLDOWN_COOKIE)?.value;
  if (rawDeviceCookie) {
    const deviceCooldownUntil = Number(rawDeviceCookie);
    if (Number.isFinite(deviceCooldownUntil) && deviceCooldownUntil > nowMs) {
      const retryAfterSec = Math.max(
        1,
        Math.min(
          DEVICE_COOLDOWN_MAX_AGE_SEC,
          Math.ceil((deviceCooldownUntil - nowMs) / 1000)
        )
      );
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
  }

  // 2. Cek Lapis Per IP (Sliding Window: maks. 10 pesan / 60 detik per IP)
  const clientIp = getClientIp(request);
  const cutoff = nowMs - IP_WINDOW_MS;
  const recentIpTimestamps = (ipRequestTimestampsMap.get(clientIp) ?? []).filter(
    (ts) => ts > cutoff
  );

  if (recentIpTimestamps.length >= IP_MAX_REQUESTS_PER_WINDOW) {
    const oldestActiveTs = recentIpTimestamps[0] ?? nowMs;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldestActiveTs + IP_WINDOW_MS - nowMs) / 1000)
    );
    return NextResponse.json(
      {
        error: `Lalu lintas pengiriman sedang padat. Coba kirim lagi dalam ${formatCooldownLabel(retryAfterSec)}.`,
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

  const extraBlockedWords = await fetchDynamicBlockedWords();
  const validation = validateStudentMessageInput(
    {
      author_name: body.author_name,
      school_or_target: body.school_or_target,
      message: body.message,
    },
    extraBlockedWords
  );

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

    const savedAtMs = Date.now();
    const updatedTimestamps = [
      ...recentIpTimestamps.filter((ts) => ts > savedAtMs - IP_WINDOW_MS),
      savedAtMs,
    ];
    ipRequestTimestampsMap.set(clientIp, updatedTimestamps);

    const deviceCooldownUntil = savedAtMs + STUDENT_MSG_COOLDOWN_MS;
    const response = NextResponse.json({ data }, { status: 201 });
    response.cookies.set(DEVICE_COOLDOWN_COOKIE, String(deviceCooldownUntil), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: DEVICE_COOLDOWN_MAX_AGE_SEC,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Terjadi gangguan server saat menyimpan pesan. Coba lagi nanti." },
      { status: 500 }
    );
  }
}
