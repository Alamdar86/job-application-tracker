// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { authRequired, sessionToken } from "../../../../lib/auth";
export const dynamic = "force-dynamic";
export async function POST(request) {
  if (!authRequired()) return NextResponse.json({ ok: true, authRequired: false });
  const { password } = await request.json().catch(() => ({}));
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, authRequired: true });
  res.cookies.set("tracker_session", sessionToken(), { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
