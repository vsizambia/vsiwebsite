import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { ensureVolunteerTable, volunteerPublicPool } from "../../../lib/db";
import { ECZ_2026_LOCATION_HIERARCHY } from "../../data/ecz-2026-location-hierarchy";

const db = volunteerPublicPool;
import crypto from "node:crypto";

const clean = (value) => typeof value === "string" ? value.trim() : null;

const escapeHtml = value => String(value ?? "").replace(/[&<>"]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
async function sendVolunteerVerificationEmail({ email, fullName, token, siteOrigin }) {
  if (!process.env.RESEND_API_KEY || !process.env.VOLUNTEER_PORTAL_FROM_EMAIL) throw new Error("Email delivery is not configured.");
  const verifyUrl = new URL("/api/volunteers/verify", siteOrigin);
  verifyUrl.searchParams.set("token", token);
  const html = '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#18324b"><h1 style="color:#07365f">Verify your VSI volunteer application</h1><p>Hello ' + escapeHtml(fullName) + ',</p><p>We received a volunteer application using this email address. To confirm that you control this address, please select the button below.</p><p style="margin:28px 0"><a href="' + escapeHtml(verifyUrl.toString()) + '" style="background:#07365f;color:#fff;padding:13px 20px;text-decoration:none;border-radius:5px;display:inline-block">Verify my email address</a></p><p>This link expires in 24 hours and can only be used once. Your application will remain pending and will not be available to the VSI recruitment team until you complete this step.</p><p>If you did not submit this application, you can ignore this message.</p><p>Kind regards,<br>Visionary Students Initiative (VSI)</p></div>';
  const response = await fetch("https://api.resend.com/emails", { method:"POST", headers:{Authorization:"Bearer " + process.env.RESEND_API_KEY,"Content-Type":"application/json"}, body:JSON.stringify({from:process.env.VOLUNTEER_PORTAL_FROM_EMAIL,to:[email],subject:"Verify your VSI volunteer application",html}), signal:AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Resend returned HTTP " + response.status);
}

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;

function getClientIp(request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (!realIp) throw new Error("Trusted client IP is unavailable.");
  return realIp;
}

function hashRateKey(ip) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Volunteer application rate limiting is not configured.");
  return crypto.createHmac("sha256", secret).update(ip).digest("hex");
}

async function allowVolunteerApplication(request) {
  const ip = getClientIp(request);
  const keyHash = hashRateKey(ip);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [keyHash]);
    await client.query("DELETE FROM volunteer_application_rate_limits WHERE created_at < NOW() - INTERVAL '1 hour'");
    const count = await client.query("SELECT COUNT(*)::int AS count FROM volunteer_application_rate_limits WHERE key_hash = $1 AND created_at >= NOW() - INTERVAL '1 hour'", [keyHash]);
    if (count.rows[0].count >= RATE_LIMIT) {
      await client.query("ROLLBACK");
      return false;
    }
    await client.query("INSERT INTO volunteer_application_rate_limits (key_hash) VALUES ($1)", [keyHash]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

function validateProfilePictureData(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") throw new Error("Please provide a profile picture.");
  const match = dataUrl.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error("Profile picture must be a valid JPEG image.");
  const encoded = match[1];
  if (encoded.length > 1400000) throw new Error("Please upload a smaller profile picture (maximum 1 MB).");
  const buffer = Buffer.from(encoded, "base64");
  if (buffer.length < 4 || buffer.length > 1000000 ||
      buffer.toString("base64").replace(/=+$/, "") !== encoded.replace(/=+$/, "") ||
      buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff ||
      buffer[buffer.length - 2] !== 0xff || buffer[buffer.length - 1] !== 0xd9) {
    throw new Error("The uploaded profile picture is not a valid JPEG file.");
  }
  return buffer;
}

async function storeProfilePicture(buffer, volunteerId) {
  const blob = await put(`volunteers/${volunteerId}/profile-${crypto.randomUUID()}.jpg`, buffer, {
    access: "private",
    contentType: "image/jpeg",
    addRandomSuffix: false,
  });
  return blob.url;
}

function ageOnToday(dateOfBirth) {
  const [year, month, day] = dateOfBirth.split("-").map(Number);
  const today = new Date();
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age--;
  return age;
}

function isValidZambiaResidence(provinceName, districtName, constituencyName, wardName) {
  const province = ECZ_2026_LOCATION_HIERARCHY.find((item) => item.name === provinceName);
  const district = province?.districts.find((item) => item.name === districtName);
  const constituency = district?.constituencies.find((item) => item.name === constituencyName);
  return Boolean(constituency?.wards.some((item) => item.name === wardName));
}

function parseDateOfBirth(value) {
  const raw = clean(value);
  if (!raw) return null;
  const match = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, day, month, year] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== Number(month) - 1 || date.getUTCDate() !== Number(day)) return null;
  const today = new Date();
  const dob = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (dob > new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))) return null;
  return `${year}-${month}-${day}`;
}

export async function POST(request) {
  if (!db) return NextResponse.json({ error: "Volunteer application submission is temporarily unavailable." }, { status: 503 });
  try {
    if (!process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32 || !request.headers.get("x-real-ip")) return NextResponse.json({ error: "Application submission is temporarily unavailable." }, { status: 503 });
    const maxBodyBytes = 2 * 1024 * 1024;
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > maxBodyBytes) return NextResponse.json({ error: "Application payload is too large. Please reduce the profile photo size and try again." }, { status: 413 });
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > maxBodyBytes) return NextResponse.json({ error: "Application payload is too large. Please reduce the profile photo size and try again." }, { status: 413 });
    let body;
    try { body = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Please submit a valid application form." }, { status: 400 }); }
    const required = ["fullName","dateOfBirth","nationality","gender","faith","email","phone","province","district","constituency","ward","category","skills","availability","hoursPerWeek","motivation","referenceName","referenceOrganization","referencePhone","referenceEmail","emergencyName","emergencyPhone"];
    if (!required.every((field) => clean(body[field]) !== null && clean(body[field]) !== "")) return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
    const dateOfBirth = parseDateOfBirth(body.dateOfBirth);
    const hoursPerWeek = Number(body.hoursPerWeek);
    if (!dateOfBirth) return NextResponse.json({ error: "Please enter a valid date of birth in DD/MM/YYYY format." }, { status: 400 });
    if (ageOnToday(dateOfBirth) < 18) return NextResponse.json({ error: "VSI membership and volunteer applications are open only to people aged 18 or older." }, { status: 400 });
    if (!isValidZambiaResidence(clean(body.province), clean(body.district), clean(body.constituency), clean(body.ward))) return NextResponse.json({ error: "VSI volunteer applicants must currently reside in Zambia. Please select a valid Zambian province, district, constituency and ward." }, { status: 400 });
    if (!Number.isInteger(hoursPerWeek) || hoursPerWeek < 1 || hoursPerWeek > 40) return NextResponse.json({ error: "Please select a valid number of volunteer hours per week." }, { status: 400 });
    if (body.membershipFeeAccepted !== true) return NextResponse.json({ error: "Please confirm the VSI membership fee of ZMW 30 monthly." }, { status: 400 });
    if (body.consent !== true) return NextResponse.json({ error: "Please acknowledge the Privacy Policy and volunteer data-processing notice." }, { status: 400 });
    if (body.photoProcessingConsent !== true) return NextResponse.json({ error: "Consent is required to process the profile photograph for volunteer administration." }, { status: 400 });
    let profilePictureBuffer;
    try { profilePictureBuffer = validateProfilePictureData(body.profilePicture); }
    catch (photoValidationError) { return NextResponse.json({ error: photoValidationError.message }, { status: 400 }); }
    const applicantAge = ageOnToday(dateOfBirth);
    if (applicantAge < 18) {
      if (!clean(body.guardianName) || !clean(body.guardianRelationship) || !clean(body.guardianPhone) || body.guardianConsent !== true) {
        return NextResponse.json({ error: "Applicants under 18 require parent or legal guardian details and consent before submission." }, { status: 400 });
      }
    }
    const elsewhere = body.volunteeringElsewhere === true;
    const convicted = body.criminalConviction === true;
    const disability = body.disability === true;
    if (elsewhere && !clean(body.otherVolunteeringDetails)) return NextResponse.json({ error: "Please describe your current volunteering elsewhere." }, { status: 400 });
    if (convicted && !clean(body.criminalOffenceDetails)) return NextResponse.json({ error: "Please provide details of the disclosed conviction." }, { status: 400 });
    if (disability && (!body.disabilityCertificate || !body.disabilityCertificate.startsWith("data:"))) return NextResponse.json({ error: "Please upload your disability certificate." }, { status: 400 });
    if (body.profilePicture && (typeof body.profilePicture !== "string" || !body.profilePicture.startsWith("data:image/") || body.profilePicture.length > 1200000)) return NextResponse.json({ error: "Please upload a smaller profile picture (maximum 1 MB)." }, { status: 400 });
    if (body.disabilityCertificate && (typeof body.disabilityCertificate !== "string" || body.disabilityCertificate.length > 2500000)) return NextResponse.json({ error: "Please upload a smaller disability certificate (maximum 2 MB)." }, { status: 400 });
    if (!await allowVolunteerApplication(request)) return NextResponse.json({ error: "Too many application attempts. Please try again later." }, { status: 429 });

    await ensureVolunteerTable();
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenHash = crypto.createHash("sha256").update(verificationToken).digest("hex");
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const result = await db.query(
      `INSERT INTO volunteer_applications
       (full_name, date_of_birth, nationality, gender, faith, email, phone, province, district, constituency, ward, location, current_occupation, education, category, skills, availability, hours_per_week, motivation, volunteering_elsewhere, other_volunteering_details, past_volunteer_positions, reference_name, reference_organization, reference_phone, reference_email, criminal_conviction, criminal_offence_details, disability, disability_certificate, disability_certificate_name, profile_picture, emergency_name, emergency_phone, membership_fee_acknowledged, consent, privacy_policy_version, privacy_notice_accepted_at, photo_processing_consent, public_media_consent, guardian_name, guardian_relationship, guardian_phone, guardian_email, guardian_consent, guardian_consent_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, NOW(), $38, $39, $40, $41, $42, $43, $44, CASE WHEN $44 THEN NOW() ELSE NULL END)
       RETURNING id, created_at`,
      [clean(body.fullName), dateOfBirth, clean(body.nationality), clean(body.gender), clean(body.faith), clean(body.email)?.toLowerCase(), clean(body.phone), clean(body.province), clean(body.district), clean(body.constituency), clean(body.ward), clean(body.location) || [clean(body.district), clean(body.province)].filter(Boolean).join(", "), clean(body.currentOccupation), clean(body.education), clean(body.category), clean(body.skills), clean(body.availability), hoursPerWeek, clean(body.motivation), elsewhere, clean(body.otherVolunteeringDetails), clean(body.pastVolunteerPositions), clean(body.referenceName), clean(body.referenceOrganization), clean(body.referencePhone), clean(body.referenceEmail)?.toLowerCase(), convicted, clean(body.criminalOffenceDetails), disability, disability ? body.disabilityCertificate : null, disability ? clean(body.disabilityCertificateName) : null, null, clean(body.emergencyName), clean(body.emergencyPhone), true, true, clean(body.privacyPolicyVersion) || '2026-09', body.photoProcessingConsent === true, body.publicMediaConsent === true, applicantAge < 18 ? clean(body.guardianName) : null, applicantAge < 18 ? clean(body.guardianRelationship) : null, applicantAge < 18 ? clean(body.guardianPhone) : null, applicantAge < 18 ? clean(body.guardianEmail)?.toLowerCase() : null, applicantAge < 18 && body.guardianConsent === true]
    );

    await db.query(
      `INSERT INTO data_protection_consent_log (subject_type,subject_id,consent_type,policy_version,granted) VALUES
       ('volunteer', $1, 'privacy_notice', $2, TRUE),
       ('volunteer', $1, 'profile_photo_processing', $2, TRUE),
       ('volunteer', $1, 'public_media', $2, $3)`,
      [result.rows[0].id, clean(body.privacyPolicyVersion) || '2026-09', body.publicMediaConsent === true]
    );
    if (applicantAge < 18) {
      await db.query(`INSERT INTO data_protection_consent_log (subject_type,subject_id,consent_type,policy_version,granted) VALUES ('volunteer',$1,'parent_or_guardian_consent',$2,TRUE)`, [result.rows[0].id, clean(body.privacyPolicyVersion) || '2026-09']);
    }

    let profilePicture = null;
    try {
      profilePicture = await storeProfilePicture(profilePictureBuffer, result.rows[0].id);
      if (profilePicture) await db.query("UPDATE volunteer_applications SET profile_picture = $1 WHERE id = $2", [profilePicture, result.rows[0].id]);
    } catch (photoError) {
      console.error("VSI volunteer profile picture could not be stored:", photoError);
      throw photoError;
    }

    const verification = await db.query(
      "SELECT public.vsi_volunteer_create_email_verification($1,$2,$3) AS created",
      [result.rows[0].id, verificationTokenHash, verificationExpiresAt]
    );
    if (verification.rows[0]?.created !== true) throw new Error("Unable to create the volunteer email verification request.");

    const requestHost = (request.headers.get("host") || "").split(":")[0].toLowerCase();
    const siteOrigin = ["www.vsizambia.org", "vsizambia.org"].includes(requestHost) ? "https://" + requestHost : "https://www.vsizambia.org";
    let emailSent = false;
    try {
      await sendVolunteerVerificationEmail({ email: clean(body.email).toLowerCase(), fullName: clean(body.fullName), token: verificationToken, siteOrigin });
      emailSent = true;
    } catch (emailError) {
      console.error("VSI volunteer verification email failed:", { applicationId: result.rows[0].id, message: emailError.message });
    }

    return NextResponse.json({
      ok: true, id: result.rows[0].id, emailSent, emailVerified: false,
      message: emailSent
        ? "Your application has been saved successfully. Please check your email inbox (and spam folder) for the verification link. Your application will only be submitted to VSI for review after you verify your email address."
        : "Your application has been saved, but we could not send the verification email. Please contact VSI for assistance before trying to apply again."
    }, { status: 201 });
  } catch (error) {
    console.error("Volunteer application error:", error);
    const detail = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return NextResponse.json({ error: "We could not submit your application. Please try again.", ...(detail ? { detail } : {}) }, { status: 500 });
  }
}
