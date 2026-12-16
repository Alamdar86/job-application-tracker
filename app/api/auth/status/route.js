// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { authRequired, isAuthorized } from "../../../../lib/auth";
export const dynamic = "force-dynamic";
export async function GET(request) {
  return NextResponse.json({ authRequired: authRequired(), loggedIn: isAuthorized(request) });
}
