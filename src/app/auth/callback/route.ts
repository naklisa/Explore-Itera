import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isIteraStudentEmail } from "@/lib/supabase/types";

function getSafeOrigin(request: Request): string {
  const requestUrl = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  const isLocal = process.env.NODE_ENV === "development";

  if (!isLocal && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return requestUrl.origin;
}

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/daftar-kating";
  const trimmed = rawNext.trim();
  if (trimmed === "/admin" || trimmed.startsWith("/admin/")) {
    return trimmed;
  }
  if (trimmed === "/daftar-kating") {
    return trimmed;
  }
  return "/daftar-kating";
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = getSafeNextPath(requestUrl.searchParams.get("next"));
  const origin = getSafeOrigin(request);

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}${nextPath}?error=not_configured`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}${nextPath}?error=auth_failed`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}${nextPath}?error=auth_failed`);
  }

  const user =
    data.user ?? (await supabase.auth.getUser()).data.user ?? null;

  if (!isIteraStudentEmail(user?.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}${nextPath}?error=invalid_domain`);
  }

  return NextResponse.redirect(`${origin}${nextPath}`);
}
