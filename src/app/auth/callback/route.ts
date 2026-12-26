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

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const origin = getSafeOrigin(request);

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/daftar-kating?error=not_configured`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/daftar-kating?error=auth_failed`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/daftar-kating?error=auth_failed`);
  }

  const user =
    data.user ?? (await supabase.auth.getUser()).data.user ?? null;

  if (!isIteraStudentEmail(user?.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/daftar-kating?error=invalid_domain`);
  }

  return NextResponse.redirect(`${origin}/daftar-kating`);
}
