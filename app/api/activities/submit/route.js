import {NextResponse} from "next/server";
import crypto from "node:crypto";
import {pool,volunteerPortalPool} from "../../../../lib/db";
import {hmac,identityDigest,ipDigest,originAllowed,portalSecret,safeEqualHex} from "../../../../lib/volunteer-portal-auth";
import {ACTIVITY_CATALOGUE} from "../../../../app/admin/activities/add/activity-catalogue";

const hours=(s,e)=>{const[a,b]=String(s).split(":").map(Number),[c,d]=String(e).split(":").map(Number);let m=c*60+d-(a*60+b);if(m<0)m+=1440;return +(m/60).toFixed(2)};
const clean=v=>typeof v==="string"?v.trim():"";
const ACTIVITY_RATE_LIMIT=20;
const VERIFY_RATE_LIMIT=10;
const VERIFY_TTL_SECONDS=4*60*60;
const CODE_TTL_MINUTES=10;
const GENERIC_CODE_MESSAGE="If the VSI ID and email match an approved volunteer application, a verification code will be sent to the registered email address.";
const MAX_BODY_BYTES=16000;

function getClientIp(request){
 const ip=request.headers.get("x-real-ip")?.trim();
 if(!ip)throw new Error("Trusted client IP is unavailable.");
 return ip;
}

function hashRateKey(ip){
 const secret=process.env.ADMIN_SESSION_SECRET;
 if(!secret||secret.length<32)throw new Error("Activity rate limiting is not configured.");
 return crypto.createHmac("sha256",secret).update(ip).digest("hex");
}

async function allowRate(request,prefix,limit){
 const keyHash=`${prefix}:${hashRateKey(getClientIp(request))}`;
 const client=await pool.connect();
 try{
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(hashtext($1))",[keyHash]);
  await client.query("DELETE FROM volunteer_activity_security_rate_limits WHERE created_at < NOW() - INTERVAL '1 hour'");
  const count=await client.query("SELECT COUNT(*)::int AS count FROM volunteer_activity_security_rate_limits WHERE key_hash=$1 AND created_at>=NOW()-INTERVAL '1 hour'",[keyHash]);
  if(count.rows[0].count>=limit){await client.query("ROLLBACK");return false;}
  await client.query("INSERT INTO volunteer_activity_security_rate_limits(key_hash) VALUES($1)",[keyHash]);
  await client.query("COMMIT");
  return true;
 }catch(error){await client.query("ROLLBACK").catch(()=>{});throw error}finally{client.release()}
}

function verificationToken(applicationId){
 const secret=process.env.ADMIN_SESSION_SECRET;
 if(!secret||secret.length<32)throw new Error("Activity verification is not configured.");
 const exp=Math.floor(Date.now()/1000)+VERIFY_TTL_SECONDS;
 const payload=`${applicationId}:${exp}`;
 const sig=crypto.createHmac("sha256",secret).update(payload).digest("hex");
 return Buffer.from(JSON.stringify({a:String(applicationId),e:exp,s:sig})).toString("base64url");
}

function verifiedApplicationId(token){
 try{
  const data=JSON.parse(Buffer.from(String(token),"base64url").toString("utf8"));
  if(typeof data.a!=="string"||!data.a||Number(data.e)<Math.floor(Date.now()/1000)||typeof data.s!=="string")return null;
  const secret=process.env.ADMIN_SESSION_SECRET;
  if(!secret||secret.length<32)return null;
  const expected=crypto.createHmac("sha256",secret).update(`${data.a}:${data.e}`).digest("hex");
  const actual=Buffer.from(data.s),wanted=Buffer.from(expected);
  return actual.length===wanted.length&&crypto.timingSafeEqual(actual,wanted)?data.a:null;
 }catch{return null}
}

const catalogueByCode=new Map(ACTIVITY_CATALOGUE.map(entry=>{const [code,name,project,directorate,sdgs,auAgenda]=Array.isArray(entry)?entry:[entry.code,entry.name,entry.project,entry.directorate,entry.sdgs,entry.auAgenda];return [String(code).trim().toUpperCase(),{code:String(code).trim(),name,project,directorate,sdgs,auAgenda}]}));

export async function POST(request){
 if(!originAllowed(request))return NextResponse.json({error:"Request could not be verified."},{status:403,headers:{"Cache-Control":"no-store"}});
 if(!process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_SESSION_SECRET.length<32||!process.env.VOLUNTEER_PORTAL_SESSION_SECRET||process.env.VOLUNTEER_PORTAL_SESSION_SECRET.length<32||!request.headers.get("x-real-ip"))return NextResponse.json({error:"Activity submission is temporarily unavailable."},{status:503});
 const contentLength=Number(request.headers.get("content-length")||0);
 if(contentLength>MAX_BODY_BYTES)return NextResponse.json({error:"The activity submission is too large."},{status:413});
 let rawBody;
 try{rawBody=await request.text()}catch{return NextResponse.json({error:"Please submit a valid activity record."},{status:400})}
 if(Buffer.byteLength(rawBody,"utf8")>MAX_BODY_BYTES)return NextResponse.json({error:"The activity submission is too large."},{status:413});
 let b;
 try{b=JSON.parse(rawBody)}catch{return NextResponse.json({error:"Please submit a valid activity record."},{status:400})}

 try{
  if(b.action==="request-code"){
   if(!await allowRate(request,"activity-code-request",10))return NextResponse.json({error:"Too many verification requests. Please try again later."},{status:429});
   const volunteerId=clean(b.volunteerId).toUpperCase();
   const email=clean(b.email).toLowerCase();
   if(!/^[A-Z0-9-]{3,32}$/.test(volunteerId)||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({message:GENERIC_CODE_MESSAGE},{headers:{"Cache-Control":"no-store"}});
   portalSecret();
   const identityHash=identityDigest(volunteerId,email);
   const clientIpHash=ipDigest(request);
   const found=await volunteerPortalPool.query(
    `SELECT id,email FROM volunteer_applications
      WHERE UPPER(TRIM(volunteer_id))=$1 AND LOWER(TRIM(email))=$2
        AND LOWER(TRIM(status))='approved' AND volunteer_id IS NOT NULL LIMIT 1`,
    [volunteerId,email]
   );
   const challengeId=crypto.randomUUID();
   const code=String(crypto.randomInt(0,1000000)).padStart(6,"0");
   const challengeClient=await volunteerPortalPool.connect();
   try{
    await challengeClient.query("BEGIN");
    await challengeClient.query("SELECT pg_advisory_xact_lock(hashtext($1))",[clientIpHash]);
    const counts=await challengeClient.query(
     `SELECT COUNT(*) FILTER (WHERE client_ip_hash=$1)::int AS ip_count,
             COUNT(*) FILTER (WHERE identity_hash=$2)::int AS identity_count
        FROM volunteer_portal_challenges WHERE created_at>NOW()-INTERVAL '1 hour'`,
     [clientIpHash,identityHash]
    );
    if(counts.rows[0].ip_count>=10||counts.rows[0].identity_count>=5){
     await challengeClient.query("ROLLBACK");
     return NextResponse.json({error:"Too many verification requests. Please try again later."},{status:429});
    }
    await challengeClient.query(
     `UPDATE volunteer_portal_challenges SET expires_at=NOW()
       WHERE identity_hash=$1 AND consumed_at IS NULL AND expires_at>NOW()`,
     [identityHash]
    );
    await challengeClient.query(
     `INSERT INTO volunteer_portal_challenges
       (id,volunteer_application_id,code_hash,identity_hash,client_ip_hash,expires_at)
      VALUES($1,$2,$3,$4,$5,NOW()+INTERVAL '${CODE_TTL_MINUTES} minutes')`,
     [challengeId,found.rows[0]?.id??null,hmac(`otp:${challengeId}:${code}`),identityHash,clientIpHash]
    );
    await challengeClient.query("COMMIT");
   }catch(error){await challengeClient.query("ROLLBACK").catch(()=>{});throw error}
   finally{challengeClient.release()}
   if(found.rowCount){
    const apiKey=process.env.RESEND_API_KEY;
    const from=process.env.VOLUNTEER_PORTAL_FROM_EMAIL;
    if(!apiKey||!from){await volunteerPortalPool.query("DELETE FROM volunteer_portal_challenges WHERE id=$1",[challengeId]).catch(()=>{});return NextResponse.json({error:"Email verification is temporarily unavailable. Please contact VSI administration."},{status:503})}
    let mail;
    try{
     mail=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({
      from,to:[found.rows[0].email],subject:"Your VSI activity submission verification code",
      text:`Your VSI activity submission verification code is ${code}. It expires in 10 minutes and can only be used once. Do not share this code with anyone. If you did not request it, ignore this email.`,
      html:`<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0b2942"><h2 style="color:#003566">VSI Activity Submission</h2><p>Use this one-time code to verify your identity and submit your volunteer activity:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${code}</p><p>This code expires in 10 minutes and can only be used once. Do not share it with anyone.</p><p>If you did not request this code, you can ignore this email.</p></div>`
     }),signal:AbortSignal.timeout(10000)});
    }catch{await volunteerPortalPool.query("DELETE FROM volunteer_portal_challenges WHERE id=$1",[challengeId]).catch(()=>{});return NextResponse.json({error:"We could not send the verification email. Please try again later."},{status:503})}
    if(!mail.ok){await volunteerPortalPool.query("DELETE FROM volunteer_portal_challenges WHERE id=$1",[challengeId]).catch(()=>{});return NextResponse.json({error:"We could not send the verification email. Please try again later."},{status:503})}
   }
   return NextResponse.json({message:GENERIC_CODE_MESSAGE,...(found.rowCount?{challengeId}:{})},{headers:{"Cache-Control":"no-store"}});
  }

  if(b.action==="verify-code"){
   if(!await allowRate(request,"activity-code-verify",20))return NextResponse.json({error:"Too many code attempts. Please request a new code later."},{status:429});
   const challengeId=clean(b.challengeId),code=clean(b.code);
   if(!/^[0-9a-f-]{36}$/i.test(challengeId)||!/^\d{6}$/.test(code))return NextResponse.json({error:"The verification code is invalid or expired."},{status:400});
   const challengeClient=await volunteerPortalPool.connect();
   let applicationId=null;
   try{
    await challengeClient.query("BEGIN");
    const result=await challengeClient.query(
     `SELECT id,volunteer_application_id,code_hash,attempts,expires_at,consumed_at
        FROM volunteer_portal_challenges WHERE id=$1 FOR UPDATE`,[challengeId]);
    if(!result.rowCount){await challengeClient.query("ROLLBACK");return NextResponse.json({error:"The verification code is invalid or expired."},{status:400})}
    const row=result.rows[0];
    if(row.consumed_at||new Date(row.expires_at).getTime()<=Date.now()||row.attempts>=5||!row.volunteer_application_id){
     await challengeClient.query("ROLLBACK");return NextResponse.json({error:"The verification code is invalid or expired."},{status:400});
    }
    if(!safeEqualHex(row.code_hash,hmac(`otp:${challengeId}:${code}`))){
     await challengeClient.query("UPDATE volunteer_portal_challenges SET attempts=attempts+1 WHERE id=$1",[challengeId]);
     await challengeClient.query("COMMIT");return NextResponse.json({error:"The verification code is invalid or expired."},{status:400});
    }
    await challengeClient.query("UPDATE volunteer_portal_challenges SET consumed_at=NOW() WHERE id=$1",[challengeId]);
    applicationId=row.volunteer_application_id;
    await challengeClient.query("COMMIT");
   }catch(error){await challengeClient.query("ROLLBACK").catch(()=>{});throw error}
   finally{challengeClient.release()}
   const approved=await volunteerPortalPool.query("SELECT id,volunteer_id FROM volunteer_applications WHERE id=$1 AND LOWER(TRIM(status))='approved' LIMIT 1",[applicationId]);
   if(!approved.rowCount)return NextResponse.json({error:"This volunteer record is no longer eligible to submit activities."},{status:403});
   return NextResponse.json({ok:true,volunteerId:approved.rows[0].volunteer_id,verificationToken:verificationToken(applicationId)},{headers:{"Cache-Control":"no-store"}});
  }

  const applicationId=verifiedApplicationId(b.verificationToken);
  if(!applicationId)return NextResponse.json({error:"Your identity verification has expired. Please verify your email address again."},{status:403,headers:{"Cache-Control":"no-store"}});
  const suppliedVolunteerId=clean(b.volunteerId).toUpperCase();
  const volunteerResult=await volunteerPortalPool.query(
   `SELECT id,volunteer_id,status,line_manager_name FROM volunteer_applications
     WHERE id=$1 AND LOWER(TRIM(status))='approved' LIMIT 1`,[applicationId]);
  if(!volunteerResult.rowCount||clean(volunteerResult.rows[0].volunteer_id).toUpperCase()!==suppliedVolunteerId)
   return NextResponse.json({error:"The verified VSI volunteer record could not be confirmed."},{status:403});
  const volunteer=volunteerResult.rows[0];

  if(!b.activityDate||!b.activityCode||!b.startTime||!b.endTime||!b.description)return NextResponse.json({error:"Please complete all required activity fields."},{status:400});
  const activityDate=clean(b.activityDate);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(activityDate))return NextResponse.json({error:"Please enter a valid activity date."},{status:400});
  const parsedDate=new Date(activityDate+"T00:00:00.000Z");
  if(Number.isNaN(parsedDate.getTime())||parsedDate.toISOString().slice(0,10)!==activityDate)return NextResponse.json({error:"Please enter a valid activity date."},{status:400});
  if(!/^\d{2}:\d{2}$/.test(String(b.startTime))||!/^\d{2}:\d{2}$/.test(String(b.endTime)))return NextResponse.json({error:"Please enter valid activity start and end times."},{status:400});
  const duration=hours(b.startTime,b.endTime);
  if(!Number.isFinite(duration)||duration<=0||duration>24)return NextResponse.json({error:"Activity duration must be greater than zero and no more than 24 hours."},{status:400});
  const description=clean(b.description),location=clean(b.location),facilitator=clean(b.facilitator);
  if(description.length>2000||location.length>200||facilitator.length>120)return NextResponse.json({error:"Please shorten the activity description, location or facilitator fields."},{status:400});
  const catalogueActivity=catalogueByCode.get(clean(b.activityCode).toUpperCase());
  if(!catalogueActivity)return NextResponse.json({error:"Please select a valid VSI activity from the official activity catalogue."},{status:400});
  if(!await allowRate(request,"submit",ACTIVITY_RATE_LIMIT))return NextResponse.json({error:"Too many activity submissions. Please try again later."},{status:429});
  const result=await pool.query(
   `INSERT INTO volunteer_activity_register (volunteer_id,activity_date,activity_name,activity_code,project,location,start_time,end_time,hours,directorate,sdgs,au_agenda,description,supervisor_name,facilitator,verified) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,false) RETURNING id,activity_date,activity_name,activity_code,hours,facilitator,verified`,
   [volunteer.id,activityDate,catalogueActivity.name,catalogueActivity.code,catalogueActivity.project,location||null,b.startTime,b.endTime,duration,catalogueActivity.directorate,catalogueActivity.sdgs,catalogueActivity.auAgenda,description,volunteer.line_manager_name||null,facilitator||null]
  );
  return NextResponse.json({activity:result.rows[0]},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  console.error("Volunteer activity submission failed:",error?.message||"unknown error");
  return NextResponse.json({error:"Unable to process the activity right now. Please try again."},{status:500});
 }
}
