// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { isAuthorized } from "../../../lib/auth";
export const dynamic = "force-dynamic";
export async function POST(request) {
  if (!isAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({
      error:"File upload not configured. In Vercel: Storage → Create Blob store → connect to this project (sets BLOB_READ_WRITE_TOKEN), then redeploy. Until then, add documents by URL in the Documents tab.",
      setup:"BLOB_READ_WRITE_TOKEN missing",
    }, { status:501 });
  }
  try {
    const { put } = await import("@vercel/blob");
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return NextResponse.json({error:"file is required"},{status:400});
    const blob = await put(`documents/${Date.now()}-${file.name}`, file, { access:"public" });
    return NextResponse.json({ url: blob.url, name: file.name });
  } catch(e){ return NextResponse.json({error:String(e.message||e)},{status:500}); }
}
