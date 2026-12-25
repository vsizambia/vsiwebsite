import {NextResponse} from "next/server";
import crypto from "node:crypto";
import {pool} from "../../../../lib/db";
import {currentVolunteer,originAllowed} from "../../../../lib/volunteer-portal-auth";
import {ACTIVITY_CATALOGUE} from "../../../../app/admin/activities/add/activity-catalogue";

const hours=(s,e)=>{const[a,b]=String(s).split(":").map(Number),[c,d]=String(e).split(":").map(Number);let m=c*60+d-(a*60+b);if(m<0)m+=1440;return +(m/60).toFixed(2)};
const clean=v=>typeof v==="string"?v.trim():"";
const ACTIVITY_RATE_LIMIT=20;
const VERIFY_RATE_LIMIT=10;
const VERIFY_TTL_SECONDS=15*60;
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

function verificationToken(volunteerId){
 const secret=process.env.ADMIN_SESSION_SECRET;
 if(!secret||secret.length<32)throw new Error("Activity verification is not configured.");
 const exp=Math.floor(Date.now()/1000)+VERIFY_TTL_SECONDS;
 const payload=`${volunteerId}:${exp}`;
 const sig=crypto.createHmac("sha256",secret).update(payload).digest("hex");
 return Buffer.from(JSON.stringify({v:volunteerId,e:exp,s:sig})).toString("base64url");
}

function validVerificationToken(token,volunteerId){
 try{
  const data=JSON.parse(Buffer.from(String(token),"base64url").toString("utf8"));
  if(String(data.v)!==String(volunteerId)||Number(data.e)<Math.floor(Date.now()/1000)||typeof data.s!=="string")return false;
  const secret=process.env.ADMIN_SESSION_SECRET;
  if(!secret||secret.length<32)return false;
  const payload=`${data.v}:${data.e}`;
  const expected=crypto.createHmac("sha256",secret).update(payload).digest("hex");
  const actual=Buffer.from(data.s);
  const wanted=Buffer.from(expected);
  return actual.length===wanted.length&&crypto.timingSafeEqual(actual,wanted);
 }catch{return false}
}

const catalogueByCode=new Map(ACTIVITY_CATALOGUE.map(entry=>{const [code,name,project,directorate,sdgs,auAgenda]=Array.isArray(entry)?entry:[entry.code,entry.name,entry.project,entry.directorate,entry.sdgs,entry.auAgenda];return [String(code).trim().toUpperCase(),{code:String(code).trim(),name,project,directorate,sdgs,auAgenda}]}));

export async function GET(){
 try{
  const volunteer=await currentVolunteer();
  if(!volunteer)return NextResponse.json({error:"Please sign in to your volunteer portal."},{status:401,headers:{"Cache-Control":"no-store"}});
  return NextResponse.json({volunteers:[{id:volunteer.id,volunteerId:volunteer.volunteer_id,status:"approved"}]},{headers:{"Cache-Control":"no-store"}});
 }catch(error){
  console.error("Volunteer activity identity lookup failed:",error?.message||"unknown error");
  return NextResponse.json({error:"Unable to verify your volunteer session right now."},{status:500});
 }
}

export async function POST(request){
 if(!originAllowed(request))return NextResponse.json({error:"Request could not be verified."},{status:403});
 if(!process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_SESSION_SECRET.length<32||!request.headers.get("x-real-ip"))return NextResponse.json({error:"Activity submission is temporarily unavailable."},{status:503});
 const contentLength=Number(request.headers.get("content-length")||0);
 if(contentLength>MAX_BODY_BYTES)return NextResponse.json({error:"The activity submission is too large."},{status:413});
 let rawBody;
 try{rawBody=await request.text()}catch{return NextResponse.json({error:"Please submit a valid activity record."},{status:400})}
 if(Buffer.byteLength(rawBody,"utf8")>MAX_BODY_BYTES)return NextResponse.json({error:"The activity submission is too large."},{status:413});
 let b;
 try{b=JSON.parse(rawBody)}catch{return NextResponse.json({error:"Please submit a valid activity record."},{status:400})}

 try{
  const volunteer=await currentVolunteer();
  if(!volunteer)return NextResponse.json({error:"Please sign in to your volunteer portal before submitting service hours."},{status:401,headers:{"Cache-Control":"no-store"}});
  const suppliedVolunteerId=clean(b.volunteerId).toUpperCase();
  const sessionVolunteerId=clean(volunteer.volunteer_id).toUpperCase();
  if(!suppliedVolunteerId||suppliedVolunteerId!==sessionVolunteerId)return NextResponse.json({error:"The volunteer ID does not match your signed-in VSI account."},{status:403});

  if(b.action==="verify"){
   if(!await allowRate(request,"verify",VERIFY_RATE_LIMIT))return NextResponse.json({error:"Too many verification attempts. Please try again later."},{status:429});
   const contact=clean(b.contact).toLowerCase();
   const v=await pool.query("SELECT email,phone,status FROM volunteer_applications WHERE id=$1 LIMIT 1",[volunteer.id]);
   if(!v.rowCount||String(v.rows[0].status||"").trim().toLowerCase()!=="approved")return NextResponse.json({error:"We could not verify your signed-in volunteer account."},{status:403});
   const email=clean(v.rows[0].email).toLowerCase();
   const phone=clean(v.rows[0].phone).replace(/\s+/g,"");
   const suppliedPhone=contact.replace(/\s+/g,"");
   if(!contact||!((email&&contact===email)||(phone&&suppliedPhone===phone)))return NextResponse.json({error:"The contact details do not match your signed-in VSI account."},{status:403});
   return NextResponse.json({ok:true,volunteerId:volunteer.volunteer_id,verificationToken:verificationToken(volunteer.id)},{headers:{"Cache-Control":"no-store"}});
  }

  if(!b.verificationToken||!b.activityDate||!b.activityCode||!b.startTime||!b.endTime||!b.description)return NextResponse.json({error:"Please complete all required activity fields."},{status:400});
  const activityDate=clean(b.activityDate);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(activityDate))return NextResponse.json({error:"Please enter a valid activity date."},{status:400});
  const parsedDate=new Date(activityDate+"T00:00:00.000Z");
  if(Number.isNaN(parsedDate.getTime())||parsedDate.toISOString().slice(0,10)!==activityDate)return NextResponse.json({error:"Please enter a valid activity date."},{status:400});
  if(!/^\d{2}:\d{2}$/.test(String(b.startTime))||!/^\d{2}:\d{2}$/.test(String(b.endTime)))return NextResponse.json({error:"Please enter valid activity start and end times."},{status:400});
  const duration=hours(b.startTime,b.endTime);
  if(!Number.isFinite(duration)||duration<=0||duration>24)return NextResponse.json({error:"Activity duration must be greater than zero and no more than 24 hours."},{status:400});
  const description=clean(b.description);
  const location=clean(b.location);
  const facilitator=clean(b.facilitator);
  if(description.length>2000||location.length>200||facilitator.length>120)return NextResponse.json({error:"Please shorten the activity description, location or facilitator fields."},{status:400});
  const catalogueActivity=catalogueByCode.get(clean(b.activityCode).toUpperCase());
  if(!catalogueActivity)return NextResponse.json({error:"Please select a valid VSI activity from the official activity catalogue."},{status:400});
  if(!await allowRate(request,"submit",ACTIVITY_RATE_LIMIT))return NextResponse.json({error:"Too many activity submissions. Please try again later."},{status:429});

  const v=await pool.query("SELECT id,status,line_manager_name FROM volunteer_applications WHERE id=$1 LIMIT 1",[volunteer.id]);
  if(!v.rowCount||String(v.rows[0].status||"").trim().toLowerCase()!=="approved")return NextResponse.json({error:"We could not verify this volunteer for activity submission."},{status:403});
  if(!validVerificationToken(b.verificationToken,v.rows[0].id))return NextResponse.json({error:"Volunteer verification has expired. Please verify your identity again."},{status:403});
  const result=await pool.query(
   `INSERT INTO volunteer_activity_register (volunteer_id,activity_date,activity_name,activity_code,project,location,start_time,end_time,hours,directorate,sdgs,au_agenda,description,supervisor_name,facilitator,verified) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,false) RETURNING id,activity_date,activity_name,activity_code,hours,facilitator,verified`,
   [volunteer.id,activityDate,catalogueActivity.name,catalogueActivity.code,catalogueActivity.project,location||null,b.startTime,b.endTime,duration,catalogueActivity.directorate,catalogueActivity.sdgs,catalogueActivity.auAgenda,description,v.rows[0].line_manager_name||null,facilitator||null]
  );
  return NextResponse.json({activity:result.rows[0]},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(error){
  console.error("Volunteer activity submission failed:",error?.message||"unknown error");
  return NextResponse.json({error:"Unable to process the activity right now. Please try again."},{status:500});
 }
}
