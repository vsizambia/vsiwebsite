import { NextResponse } from "next/server";

// VSI's safeguarding intake is suspended. The global middleware also returns
// 404 for /api/safeguarding/*; this route-level guard is defence in depth.
// Existing safeguarding records and restricted casework routes are untouched.
export async function POST() {
  return NextResponse.json({ error: "Not found." }, { status: 404 });
}
