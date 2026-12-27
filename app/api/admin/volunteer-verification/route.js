import crypto from "node:crypto";
import {NextResponse} from "next/server";
import {pool,ensureVolunteerTable} from "../../../../lib/db";
import {isAdminAuthenticated} from "../../../../lib/admin-auth";

const unauthorized=()=>NextResponse.json({error:"Admin authentication required."},{status:401});
const escapeHtml=value=>String(value??"").replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));

async function sendVerificationEmail({email,fullName,token}){
 if(!process.env.RESEND_API_KEY||!process.env.VOLUNTEER_PORTAL_FROM_EMAIL)throw new Error("VSI volunteer email delivery is not configured.");
 const origin="https://www.vsizambia.org";
 const url=new URL("/api/volunteers/verify",origin);
 url.searchParams.set("token",token);
 const html='<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#18324b"><h1 style="color:#07365f">Verify your VSI volunteer application</h1><p>Hello '+escapeHtml(fullName)+',</p><p>VSI has issued a new email verification link for your volunteer application. Please select the button below to confirm that you control this email address.</p><p style="margin:28px 0"><a href="'+escapeHtml(url.toString())+'" style="background:#07365f;color:#fff;padding:13px 20px;text-decoration:none;border-radius:5px;display:inline-block">Verify my email address</a></p><p>This link expires in 24 hours and can only be used once. Your application will be available to the VSI recruitment team after you verify your email address.</p><p>If you did not submit this application, you can ignore this message.</p><p>Kind regards,<br>Visionary Students Initiative (VSI)</p></div>';
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.VOLUNTEER_PORTAL_FROM_EMAIL,to:[email],subject:"New verification link — VSI volunteer application",html}),signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error("Email provider returned HTTP "+response.status);
}

export async function GET(request){
 if (!(await isAdminAuthenticated(request)))return unauthorized();
 try{
  await ensureVolunteerTable();
  const r=await pool.query(`SELECT a.id,a.full_name,a.email,a.created_at,v.expires_at,v.used_at
   FROM public.volunteer_applications a
   LEFT JOIN LATERAL (
    SELECT expires_at,used_at FROM vsi_private.volunteer_application_email_verifications
    WHERE application_id=a.id ORDER BY created_at DESC LIMIT 1
   ) v ON TRUE
   WHERE a.email_verified_at IS NULL
   ORDER BY a.created_at DESC`);
  const applications=r.rows.map(x=>({...x,link_status:x.used_at?"Link already used":x.expires_at&&new Date(x.expires_at)>new Date()?"Link active":"Link expired or missing"}));
  return NextResponse.json({count:applications.length,applications});
 }catch(error){console.error("VSI unverified applicant list failed:",error);return NextResponse.json({error:"Unable to load applicants awaiting email verification."},{status:500});}
}

export async function POST(request){
 if (!(await isAdminAuthenticated(request)))return unauthorized();
 let client;
 try{
  const body=await request.json();
  const applicationId=Number(body.applicationId);
  if(!Number.isSafeInteger(applicationId)||applicationId<1)return NextResponse.json({error:"A valid application ID is required."},{status:400});
  await ensureVolunteerTable();
  client=await pool.connect();
  const found=await client.query("SELECT id,full_name,email,email_verified_at FROM public.volunteer_applications WHERE id=$1",[applicationId]);
  if(!found.rowCount)return NextResponse.json({error:"Application not found."},{status:404});
  const applicant=found.rows[0];
  if(applicant.email_verified_at)return NextResponse.json({error:"This applicant has already verified their email address. Refresh the list."},{status:409});
  const token=crypto.randomBytes(32).toString("hex");
  const tokenHash=crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt=new Date(Date.now()+24*60*60*1000);
  const created=await client.query("SELECT public.vsi_volunteer_create_email_verification($1,$2,$3) AS created",[applicationId,tokenHash,expiresAt]);
  if(created.rows[0]?.created!==true)return NextResponse.json({error:"A verification link could not be created. The applicant may already be verified."},{status:409});
  try{await sendVerificationEmail({email:applicant.email,fullName:applicant.full_name,token});}
  catch(error){console.error("VSI verification resend failed:",{applicationId,message:error.message});return NextResponse.json({error:"A new link was created, but the email could not be sent. Check Resend delivery and try again."},{status:502});}
  return NextResponse.json({ok:true,message:"Verification email sent."});
 }catch(error){console.error("VSI verification resend request failed:",error);return NextResponse.json({error:"Unable to resend the verification email."},{status:500});}
 finally{client?.release();}
}


export async function DELETE(request){
 if (!(await isAdminAuthenticated(request)))return unauthorized();
 let client;
 try{
  const body=await request.json();
  const applicationId=Number(body.applicationId);
  if(!Number.isSafeInteger(applicationId)||applicationId<1)return NextResponse.json({error:"A valid application ID is required."},{status:400});
  await ensureVolunteerTable();
  client=await pool.connect();
  await client.query("BEGIN");
  const found=await client.query("SELECT id,full_name,email,email_verified_at FROM public.volunteer_applications WHERE id=$1 FOR UPDATE",[applicationId]);
  if(!found.rowCount){await client.query("ROLLBACK");return NextResponse.json({error:"Application not found. Refresh the list."},{status:404});}
  if(found.rows[0].email_verified_at){await client.query("ROLLBACK");return NextResponse.json({error:"This applicant has already verified their email. Verified applications cannot be deleted from this queue."},{status:409});}
  await client.query("DELETE FROM public.volunteer_applications WHERE id=$1 AND email_verified_at IS NULL",[applicationId]);
  await client.query("COMMIT");
  return NextResponse.json({ok:true,message:"Unverified application deleted."});
 }catch(error){
  if(client)await client.query("ROLLBACK").catch(()=>{});
  console.error("VSI unverified application deletion failed:",error);
  return NextResponse.json({error:"Unable to delete this unverified application."},{status:500});
 }finally{client?.release();}
}
