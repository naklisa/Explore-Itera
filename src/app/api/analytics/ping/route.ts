import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { getJakartaDateString } from "@/lib/supabase/admin";

const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pagespeed|pingdom|uptime|monitor|curl|wget|python-requests/i;

// Throttle memori per visitor agar heartbeat tidak membebani Supabase Free Tier
const MIN_HEARTBEAT_GAP_MS = 25_000;
const MAX_TRACKED_VISITORS = 8_000;
const lastPingMap = new Map<string, { ts: number; path: string }>();

function pruneMap(nowMs: number): void {
  if (lastPingMap.size <= MAX_TRACKED_VISITORS) return;
  const cutoff = nowMs - 5 * 60 * 1000;
  for (const [key, entry] of lastPingMap.entries()) {
    if (entry.ts < cutoff) {
      lastPingMap.delete(key);
    }
  }
  if (lastPingMap.size > MAX_TRACKED_VISITORS) {
    const excess = lastPingMap.size - MAX_TRACKED_VISITORS;
    let removed = 0;
    for (const key of lastPingMap.keys()) {
      lastPingMap.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

function sanitizePath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const clean = raw.trim().split("?")[0]?.split("#")[0] ?? "";
  if (!clean.startsWith("/")) return null;
  if (
    clean.startsWith("/admin") ||
    clean.startsWith("/api") ||
    clean.startsWith("/auth")
  ) {
    return null;
  }
  return clean.slice(0, 80) || "/";
}

export async function POST(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  if (BOT_UA_REGEX.test(ua)) {
    return NextResponse.json({ ok: true, skipped: "bot" });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const visitorId =
    typeof body.visitorId === "string" ? body.visitorId.trim() : "";
  const path = sanitizePath(body.path);
  const isHeartbeat = body.heartbeat === true;

  if (!VISITOR_ID_REGEX.test(visitorId) || !path) {
    return NextResponse.json({ ok: true, skipped: "invalid" });
  }

  const nowMs = Date.now();
  pruneMap(nowMs);
  const prev = lastPingMap.get(visitorId);

  // Jika heartbeat di halaman yang sama < 25 detik lalu, lewati penulisan DB
  if (
    prev &&
    prev.path === path &&
    nowMs - prev.ts < MIN_HEARTBEAT_GAP_MS
  ) {
    return NextResponse.json({ ok: true, skipped: "throttled" });
  }

  lastPingMap.set(visitorId, { ts: nowMs, path });

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json({ ok: true, skipped: "unconfigured" });
  }

  const visitDate = getJakartaDateString(0);
  const countView = !isHeartbeat || !prev || prev.path !== path;

  try {
    const { error } = await adminClient.rpc("record_site_visit", {
      p_visitor_id: visitorId,
      p_path: path,
      p_visit_date: visitDate,
      p_count_view: countView,
    });

    if (error) {
      // Fallback ringan bila RPC belum dibuat namun tabel sudah ada
      await adminClient.from("active_sessions").upsert(
        {
          visitor_id: visitorId,
          last_path: path,
          last_seen_at: new Date(nowMs).toISOString(),
        },
        { onConflict: "visitor_id" }
      );
    }
  } catch {
    // Analytics tidak boleh mengganggu pengalaman pengunjung
  }

  return NextResponse.json({ ok: true });
}
