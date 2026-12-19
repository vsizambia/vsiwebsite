import { NextResponse } from "next/server";
import { volunteerPortalPool, ensureVolunteerTable } from "../../../../lib/db";
import { currentVolunteer } from "../../../../lib/volunteer-portal-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const volunteer = await currentVolunteer();
    if (!volunteer) return NextResponse.json({ error: "Please sign in to view your volunteer portal." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    if (String(volunteer.volunteer_id || "").trim().toUpperCase() !== "VSIV042") return NextResponse.json({ error: "This view is not available for this volunteer profile." }, { status: 403, headers: { "Cache-Control": "no-store" } });

    await ensureVolunteerTable();
    const result = await volunteerPortalPool.query(
      "SELECT full_name FROM volunteer_applications WHERE LOWER(status) = 'approved' AND LOWER(TRIM(COALESCE(line_manager_name, ''))) = LOWER($1) AND NULLIF(TRIM(COALESCE(full_name, '')), '') IS NOT NULL ORDER BY LOWER(full_name) ASC",
      ["Lisa Mutema"]
    );
    return NextResponse.json({ volunteers: result.rows.map(row => ({ name: row.full_name })) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Managed volunteer list request failed.", error?.message || "unknown error");
    return NextResponse.json({ error: "Unable to load the assigned volunteer list right now." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}