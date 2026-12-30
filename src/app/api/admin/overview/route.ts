import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import {
  getAdminSession,
  getJakartaDateString,
} from "@/lib/supabase/admin";

interface DailyVisitorRow {
  visit_date: string;
  visitor_id: string;
}

interface DailyStatRow {
  visit_date: string;
  page_views: number;
}

interface ActiveSessionRow {
  visitor_id: string;
  last_path: string;
  last_seen_at: string;
}

export async function GET() {
  const session = await getAdminSession();
  if (session.status !== "authorized" || !session.role) {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus akun Admin terverifikasi." },
      { status: session.status === "unauthenticated" ? 401 : 403 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.",
      },
      { status: 503 }
    );
  }

  const todayDate = getJakartaDateString(0);
  const weekStartDate = getJakartaDateString(6);
  const monthStartDate = getJakartaDateString(29);
  const twoMinutesAgoIso = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const todayStartWibIso = `${todayDate}T00:00:00+07:00`;

  const [
    activeRes,
    dailyVisitorsRes,
    dailyStatsRes,
    katingTotalRes,
    katingActiveRes,
    schoolsCountRes,
    msgTotalRes,
    msgVisibleRes,
    msgTodayRes,
    adminsCountRes,
  ] = await Promise.all([
    adminClient
      .from("active_sessions")
      .select("visitor_id, last_path, last_seen_at")
      .gte("last_seen_at", twoMinutesAgoIso),
    adminClient
      .from("daily_visitors")
      .select("visit_date, visitor_id")
      .gte("visit_date", monthStartDate)
      .limit(50_000),
    adminClient
      .from("daily_stats")
      .select("visit_date, page_views")
      .gte("visit_date", monthStartDate)
      .order("visit_date", { ascending: true }),
    adminClient
      .from("kating_profiles")
      .select("id", { count: "exact", head: true }),
    adminClient
      .from("kating_profiles")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    adminClient.from("schools").select("id", { count: "exact", head: true }),
    adminClient
      .from("student_messages")
      .select("id", { count: "exact", head: true }),
    adminClient
      .from("student_messages")
      .select("id", { count: "exact", head: true })
      .eq("is_visible", true),
    adminClient
      .from("student_messages")
      .select("id", { count: "exact", head: true })
      .gte("created_at", todayStartWibIso),
    adminClient
      .from("admin_users")
      .select("email", { count: "exact", head: true }),
  ]);

  const analyticsReady =
    !activeRes.error && !dailyVisitorsRes.error && !dailyStatsRes.error;

  // 1. Hitung Sedang Online + Halaman Teramai Saat Ini
  const activeRows = (activeRes.data ?? []) as ActiveSessionRow[];
  const pathCounter = new Map<string, number>();
  for (const row of activeRows) {
    const p = row.last_path || "/";
    pathCounter.set(p, (pathCounter.get(p) ?? 0) + 1);
  }
  const activePages = Array.from(pathCounter.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // 2. Hitung Pengunjung Unik (1 Hari, 7 Hari, 30 Hari) + Breakdown Harian
  const visitorRows = (dailyVisitorsRes.data ?? []) as DailyVisitorRow[];
  const todaySet = new Set<string>();
  const weekSet = new Set<string>();
  const monthSet = new Set<string>();
  const uniqueByDay = new Map<string, number>();

  for (const row of visitorRows) {
    const d = row.visit_date;
    monthSet.add(row.visitor_id);
    uniqueByDay.set(d, (uniqueByDay.get(d) ?? 0) + 1);
    if (d >= weekStartDate) {
      weekSet.add(row.visitor_id);
    }
    if (d === todayDate) {
      todaySet.add(row.visitor_id);
    }
  }

  // 3. Hitung Page Views (1 Hari, 7 Hari, 30 Hari)
  const statRows = (dailyStatsRes.data ?? []) as DailyStatRow[];
  const viewsByDay = new Map<string, number>();
  let views1d = 0;
  let views7d = 0;
  let views30d = 0;

  for (const row of statRows) {
    const views = Number(row.page_views) || 0;
    viewsByDay.set(row.visit_date, views);
    views30d += views;
    if (row.visit_date >= weekStartDate) {
      views7d += views;
    }
    if (row.visit_date === todayDate) {
      views1d += views;
    }
  }

  // 4. Susun Grafik 7 Hari Terakhir (terurut dari 6 hari lalu -> hari ini)
  const chart7Days = Array.from({ length: 7 }, (_, idx) => {
    const daysAgo = 6 - idx;
    const dateStr = getJakartaDateString(daysAgo);
    return {
      date: dateStr,
      label: dateStr.slice(5).replace("-", "/"),
      uniqueVisitors: uniqueByDay.get(dateStr) ?? 0,
      pageViews: viewsByDay.get(dateStr) ?? 0,
    };
  });

  const katingTotal = katingTotalRes.count ?? 0;
  const katingActive = katingActiveRes.count ?? 0;
  const msgTotal = msgTotalRes.count ?? 0;
  const msgVisible = msgVisibleRes.count ?? 0;

  return NextResponse.json(
    {
      analyticsReady,
      generatedAt: new Date().toISOString(),
      visitors: {
        onlineNow: activeRows.length,
        activePages,
        day1: { unique: todaySet.size, views: views1d },
        day7: { unique: weekSet.size, views: views7d },
        day30: { unique: monthSet.size, views: views30d },
        chart7Days,
      },
      counts: {
        katingTotal,
        katingActive,
        katingInactive: Math.max(0, katingTotal - katingActive),
        schoolsTotal: schoolsCountRes.count ?? 0,
        messagesTotal: msgTotal,
        messagesVisible: msgVisible,
        messagesHidden: Math.max(0, msgTotal - msgVisible),
        messagesToday: msgTodayRes.count ?? 0,
        coAdminsTotal: adminsCountRes.count ?? 0,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
