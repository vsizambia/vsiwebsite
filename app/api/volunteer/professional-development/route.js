import { NextResponse } from "next/server";
import { ensureVolunteerTable, pool } from "../../../../lib/db";
import { currentVolunteer, originAllowed } from "../../../../lib/volunteer-portal-auth";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 8192;

export async function POST(request) {
  if (!originAllowed(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });

  try {
    const volunteer = await currentVolunteer();
    if (!volunteer) return NextResponse.json({ error: "Please sign in to your volunteer portal before submitting a professional development record." }, { status: 401, headers: { "Cache-Control": "no-store" } });

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) return NextResponse.json({ error: "The submission is too large." }, { status: 413 });
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) return NextResponse.json({ error: "The submission is too large." }, { status: 413 });

    let body;
    try { body = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Please submit a valid record." }, { status: 400 }); }

    const submittedVolunteerId = String(body.volunteer_id || body.volunteerId || "").trim().toUpperCase();
    const submittedEmail = String(body.email || "").trim().toLowerCase();
    const sessionVolunteerId = String(volunteer.volunteer_id || "").trim().toUpperCase();
    const sessionEmail = String(volunteer.email || "").trim().toLowerCase();
    if (!sessionVolunteerId || !sessionEmail || submittedVolunteerId !== sessionVolunteerId || submittedEmail !== sessionEmail) {
      return NextResponse.json({ error: "The volunteer details do not match your signed-in VSI account." }, { status: 403 });
    }

    const programmeName = String(body.programme_name || "").trim();
    const developmentDate = String(body.development_date || "").trim();
    const provider = String(body.provider || "").trim();
    const hours = Number(body.hours);
    const notes = String(body.notes || "").trim();

    if (!programmeName || !developmentDate) return NextResponse.json({ error: "Training / programme name and completion date are required." }, { status: 400 });
    if (programmeName.length > 180 || provider.length > 180 || notes.length > 2000) return NextResponse.json({ error: "Please shorten the programme, provider or notes fields." }, { status: 400 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(developmentDate)) return NextResponse.json({ error: "Please enter a valid date." }, { status: 400 });
    const parsedDate = new Date(developmentDate + "T00:00:00.000Z");
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== developmentDate) return NextResponse.json({ error: "Please enter a valid date." }, { status: 400 });
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return NextResponse.json({ error: "Development hours must be greater than 0 and no more than 24." }, { status: 400 });

    await ensureVolunteerTable();
    const recent = await pool.query(
      "SELECT COUNT(*)::int AS count FROM volunteer_professional_development WHERE volunteer_id=$1 AND submitted_at >= NOW() - INTERVAL '1 hour'",
      [volunteer.id]
    );
    if (Number(recent.rows[0]?.count || 0) >= 10) return NextResponse.json({ error: "Too many professional development records have been submitted recently. Please try again later." }, { status: 429 });

    const duplicate = await pool.query(
      "SELECT id FROM volunteer_professional_development WHERE volunteer_id=$1 AND development_date=$2 AND LOWER(TRIM(programme_name))=LOWER(TRIM($3)) AND hours=$4 LIMIT 1",
      [volunteer.id, developmentDate, programmeName, hours]
    );
    if (duplicate.rowCount) return NextResponse.json({ error: "A matching professional development record has already been submitted." }, { status: 409 });

    const result = await pool.query(
      "INSERT INTO volunteer_professional_development (volunteer_id,programme_name,development_date,provider,hours,status,notes,review_status,source,submitted_at) VALUES ($1,$2,$3,$4,$5,'COMPLETED',$6,'PENDING','VOLUNTEER',NOW()) RETURNING id",
      [volunteer.id, programmeName, developmentDate, provider || null, hours, notes || null]
    );
    return NextResponse.json({ ok: true, id: result.rows[0].id, message: "Your record has been submitted for review." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Volunteer professional development submission failed.", error?.message || "unknown error");
    return NextResponse.json({ error: "Unable to submit professional development record." }, { status: 500 });
  }
}
