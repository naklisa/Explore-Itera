import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  // Fast-path tanpa query Supabase untuk 99% pengunjung publik yang belum login
  const hasSupabaseAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

  if (!hasSupabaseAuthCookie) {
    return NextResponse.json(
      { isAdmin: false, role: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const session = await getAdminSession();
  if (session.status !== "authorized" || !session.role || !session.user) {
    return NextResponse.json(
      { isAdmin: false, role: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      isAdmin: true,
      role: session.role,
      email: session.user.email,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
