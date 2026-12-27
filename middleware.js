import {NextResponse} from "next/server";

const SAFE_METHODS=new Set(["GET","HEAD","OPTIONS"]);
const ADMIN_COOKIE="vsi_admin_session";

// The safeguarding module is intentionally suspended. Keep its routes and
// database intact so the module can be restored later, but deny public and
// staff access while it is unpublished.
const SUSPENDED_SAFEGUARDING_PATHS=[
  "/safeguarding",
  "/auth/safeguarding",
  "/admin/safeguarding",
  "/admin/safeguarding-accounts",
  "/api/safeguarding",
  "/api/admin/safeguarding",
  "/api/admin/safeguarding-users",
  "/api/admin/safeguarding-login",
];
function isSuspendedSafeguardingPath(pathname){
  return SUSPENDED_SAFEGUARDING_PATHS.some(path=>pathname===path||pathname.startsWith(path+"/"));
}

// Validate against the actual request origin so protected admin writes work on
// branch/deployment previews without allowing cross-site requests.
function sameOrigin(request){
  const requestOrigin=new URL(request.url).origin;
  const origin=request.headers.get("origin")?.trim();
  if(origin)return origin===requestOrigin;
  const referer=request.headers.get("referer")?.trim();
  if(!referer)return false;
  try{return new URL(referer).origin===requestOrigin;}catch{return false;}
}

async function isValidSafeguardingSession(request){
  const token=request.cookies.get("vsi_safeguarding_session")?.value;
  const secret=process.env.ADMIN_SESSION_SECRET;
  if(!token||!secret||secret.length<32)return false;
  const parts=token.split(".");
  if(parts.length!==2)return false;
  const [payload,signature]=parts;
  if(!payload||!signature)return false;
  try{
    const decodeBase64Url=value=>{
      const normalized=value.replace(/-/g,"+").replace(/_/g,"/");
      const padded=normalized+"=".repeat((4-normalized.length%4)%4);
      return Uint8Array.from(atob(padded),character=>character.charCodeAt(0));
    };
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
    const validSignature=await crypto.subtle.verify("HMAC",key,decodeBase64Url(signature),new TextEncoder().encode(payload));
    if(!validSignature)return false;
    const session=JSON.parse(new TextDecoder().decode(decodeBase64Url(payload)));
    const roles=new Set(["safeguarding_lead","case_officer","read_only"]);
    return typeof session.sub==="string"&&session.sub.length>0&&
      typeof session.username==="string"&&session.username.length>0&&
      roles.has(session.role)&&Number.isInteger(session.exp)&&
      session.exp>Math.floor(Date.now()/1000);
  }catch{return false;}
}

// This signed-cookie check is only a page-navigation gate. Admin API routes
// perform the authoritative database-backed session check and idle timeout.
async function isValidAdminSession(request){
  const token=request.cookies.get(ADMIN_COOKIE)?.value;
  const secret=process.env.ADMIN_SESSION_SECRET;
  if(!token||!secret)return false;
  const [expires,nonce,signature,extra]=token.split(".");
  if(!expires||!nonce||!signature||extra||!/^[0-9]+$/.test(expires)||!/^[a-f0-9]{32}$/.test(nonce)||Number(expires)<=Math.floor(Date.now()/1000))return false;
  const payload=expires+"."+nonce;
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const signed=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload));
  const expected=Array.from(new Uint8Array(signed)).map(b=>b.toString(16).padStart(2,"0")).join("");
  if(signature.length!==expected.length)return false;
  let diff=0;for(let i=0;i<signature.length;i++)diff|=signature.charCodeAt(i)^expected.charCodeAt(i);
  return diff===0;
}

export async function middleware(request){
  const hostname=request.headers.get("host")?.split(":")[0]?.toLowerCase();
  if(hostname==="vsizambia.org"){
    const url=request.nextUrl.clone();
    url.hostname="www.vsizambia.org";
    return NextResponse.redirect(url,308);
  }
  const pathname=request.nextUrl.pathname;
  // Return a not-found response for all suspended UI and API endpoints,
  // including direct requests that bypass navigation links.
  if(isSuspendedSafeguardingPath(pathname)){
    return NextResponse.json({error:"Not found."},{status:404});
  }
  if(pathname === "/admin/safeguarding" || pathname === "/admin/safeguarding/"){
    if(await isValidSafeguardingSession(request))return NextResponse.next();
    const loginUrl=request.nextUrl.clone();
    loginUrl.pathname="/auth/safeguarding";
    loginUrl.searchParams.set("next",pathname+request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }
  if(pathname.startsWith("/admin")){
    if(await isValidAdminSession(request))return NextResponse.next();
    const loginUrl=request.nextUrl.clone();
    loginUrl.pathname="/auth/admin";
    loginUrl.searchParams.set("next",pathname+request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }
  if(!pathname.startsWith("/api/admin/"))return NextResponse.next();
  if(SAFE_METHODS.has(request.method))return NextResponse.next();
  if(!sameOrigin(request))return NextResponse.json({error:"Cross-site request blocked."},{status:403});
  return NextResponse.next();
}

export const config={matcher:["/:path*"]};
