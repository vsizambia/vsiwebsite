import { NextResponse } from "next/server";
import { pool, ensureVolunteerTable } from "../../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureVolunteerTable();
    const [volunteers, hours, gender] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS total FROM volunteer_applications WHERE status='approved'"),
      pool.query("SELECT COALESCE(SUM(a.hours),0) AS total_hours FROM volunteer_activity_register a JOIN volunteer_applications v ON v.id=a.volunteer_id WHERE v.status='approved' AND a.verified=true AND UPPER(TRIM(COALESCE(a.activity_code,''))) NOT LIKE 'FAHR%'"),
      pool.query(`SELECT
        COUNT(*) FILTER (WHERE LOWER(TRIM(COALESCE(gender,''))) IN ('male','m','man'))::int AS male,
        COUNT(*) FILTER (WHERE LOWER(TRIM(COALESCE(gender,''))) IN ('female','f','woman'))::int AS female,
        COUNT(*) FILTER (WHERE NULLIF(TRIM(COALESCE(gender,'')),'') IS NOT NULL AND LOWER(TRIM(gender)) NOT IN ('male','m','man','female','f','woman','prefer not to say','prefer_not_to_say'))::int AS other,
        COUNT(*) FILTER (WHERE NULLIF(TRIM(COALESCE(gender,'')),'') IS NULL OR LOWER(TRIM(gender)) IN ('prefer not to say','prefer_not_to_say'))::int AS notRecorded
        FROM volunteer_applications WHERE status='approved'`)
    ]);
    const counts = gender.rows[0] || {};
    return NextResponse.json({
      totalVolunteers: Number(volunteers.rows[0]?.total || 0),
      verifiedServiceHours: Number(hours.rows[0]?.total_hours || 0),
      gender: {
        male: Number(counts.male || 0),
        female: Number(counts.female || 0),
        other: Number(counts.other || 0),
        notRecorded: Number(counts.notrecorded || 0)
      }
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Public volunteer statistics failed:", error);
    return NextResponse.json({ error: "Volunteer statistics are temporarily unavailable." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
