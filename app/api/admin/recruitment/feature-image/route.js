import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { inspectImageUpload } from "../../../../../lib/secure-image-upload";
import { isAdminAuthenticated } from "../../../../../lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024;
export async function POST(request) {
  if (!(await isAdminAuthenticated(request))) return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_SIZE + 256 * 1024) return NextResponse.json({ error: "Image upload is too large." }, { status: 413 });
    const form = await request.formData();
    const checked = await inspectImageUpload(form.get("file"), MAX_SIZE);
    if (checked.error) return NextResponse.json({ error: checked.error }, { status: 400 });
    const blob = await put(`recruitment/opportunities/${randomUUID()}.${checked.extension}`, checked.bytes, {
      access: "public",
      contentType: checked.contentType,
      addRandomSuffix: false,
      cacheControlMaxAge: 31536000,
    });
    return NextResponse.json({ ok: true, url: blob.url });
  } catch (error) {
    console.error("Recruitment feature image upload:", error);
    return NextResponse.json({ error: "Image upload failed. Please try again." }, { status: 500 });
  }
}
