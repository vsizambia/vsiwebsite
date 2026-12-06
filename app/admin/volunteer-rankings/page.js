"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";

const NAVY="#0b3052", GOLD="#c8a96b";
const fmt=n=>Number(n||0).toLocaleString("en-ZM",{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};

export default function VolunteerRankings(){
 const [authenticated,setAuthenticated]=useState(false),[checking,setChecking]=useState(true);
 const [authStep,setAuthStep]=useState("password"),[password,setPassword]=useState(""),[authCode,setAuthCode]=useState(""),[loginError,setLoginError]=useState("");
 const [applications,setApplications]=useState([]),[activities,setActivities]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState("");
 const [metric,setMetric]=useState("combined"),[limit,setLimit]=useState("20"),[from,setFrom]=useState("2026-09-01"),[to,setTo]=useState(""),[query,setQuery]=useState("");
 async function load(){
  setLoading(true);setError("");
  try{
   const [vr,ar]=await Promise.all([fetch("/api/admin/volunteers",{cache:"no-store"}),fetch("/api/admin/activity",{cache:"no-store"})]);
   if(vr.status===401||ar.status===401){setAuthenticated(false);return;}
   const [vd,ad]=await Promise.all([vr.json(),ar.json()]);
   if(!vr.ok)throw new Error(vd.error||"Unable to load the volunteer register.");
   if(!ar.ok)throw new Error(ad.error||"Unable to load the activity register.");
   setApplications((vd.applications||[]).filter(a=>String(a.status).toLowerCase()==="approved"));
   setActivities(ad.activities||[]);setAuthenticated(true);
  }catch(e){setError(e.message)}finally{setLoading(false);setChecking(false)}
 }
 useEffect(()=>{load()},[]);
 async function login(e){
  e.preventDefault();setLoginError("");
  try{const payload=authStep==="code"?{code:authCode}:{password};
   const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to sign in.");
   if(d.requiresAuthenticator){setAuthStep("code");setAuthCode("");return;}
   setPassword("");setAuthCode("");await load();
  }catch(e){setLoginError(e.message)}
 }
 async function logout(){await fetch("/api/admin/login",{method:"DELETE"});setAuthenticated(false);setApplications([]);setActivities([])}
 const rows=useMemo(()=>{
  const totals=new Map();
  for(const a of activities){
   if(!(a.verified===true||a.verified===1||a.verified==="true"))continue;
   const date=String(a.activity_date||"").slice(0,10);
   if(from&&date<from)continue;if(to&&date>to)continue;
   const id=String(a.volunteer_id);const item=totals.get(id)||{service:0,pd:0};
   const code=String(a.activity_code||"").trim().toUpperCase();
   if(code.startsWith("FAHR"))item.pd+=Number(a.hours||0);else item.service+=Number(a.hours||0);
   totals.set(id,item);
  }
  const all=applications.map(a=>{
   const t=totals.get(String(a.id))||{service:0,pd:0};
   const service=Number(t.service.toFixed(2)),pd=Number(t.pd.toFixed(2));
   return {id:a.id,volunteerId:a.volunteer_id||"",name:a.full_name||"Unnamed volunteer",service,pd,total:Number((service+pd).toFixed(2))};
  }).filter(x=>(x.service+x.pd)>0);
  const sortKey=metric==="service"?"service":metric==="pd"?"pd":"total";
  all.sort((a,b)=>b[sortKey]-a[sortKey]||a.name.localeCompare(b.name));
  const searched=all.filter(x=>x.name.toLowerCase().includes(query.trim().toLowerCase()));
  return limit==="all"?searched:searched.slice(0,Number(limit));
 },[applications,activities,from,to,metric,limit,query]);
 const totals=useMemo(()=>{
  const sums={service:0,pd:0,total:0};
  for(const a of activities){
   if(!(a.verified===true||a.verified===1||a.verified==="true"))continue;
   const date=String(a.activity_date||"").slice(0,10);
   if(from&&date<from)continue;if(to&&date>to)continue;
   const code=String(a.activity_code||"").trim().toUpperCase();
   if(code.startsWith("FAHR"))sums.pd+=Number(a.hours||0);else sums.service+=Number(a.hours||0);
  }
  sums.total=sums.service+sums.pd;
  return {service:Number(sums.service.toFixed(2)),pd:Number(sums.pd.toFixed(2)),total:Number(sums.total.toFixed(2))};
 },[activities,from,to]);
 function exportCsv(){
  const lines=[["Rank","Volunteer ID","Volunteer","Service hours","Professional development hours","Combined hours"],...rows.map((r,i)=>[i+1,r.volunteerId,r.name,r.service.toFixed(2),r.pd.toFixed(2),r.total.toFixed(2)])];
  const csv=lines.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const blob=new Blob(["\\uFEFF",csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="VSI-volunteer-rankings.csv";a.click();URL.revokeObjectURL(url);
 }
 const input={border:"1px solid #d7e0e8",borderRadius:10,padding:"11px 12px",background:"#fff",color:"#17324b",fontSize:14,minWidth:0,width:"100%"};
 if(checking)return <main style={{minHeight:"60vh",display:"grid",placeItems:"center",color:NAVY}}>Loading volunteer rankings…</main>;
 if(!authenticated)return <main style={{minHeight:"75vh",display:"grid",placeItems:"center",padding:24,background:"#f5f8fb"}}><form onSubmit={login} style={{width:"min(100%,440px)",background:"#fff",padding:32,borderRadius:20,border:"1px solid #dce5ed",boxShadow:"0 18px 50px #0b30520d"}}><p style={{fontSize:11,fontWeight:800,letterSpacing:".14em",color:GOLD}}>SECURE VSI ADMIN</p><h1 style={{color:NAVY,margin:"8px 0"}}>Volunteer rankings</h1><p style={{color:"#647789",fontSize:14}}>Sign in with your VSI administrator credentials.</p><label style={{display:"block",fontSize:12,fontWeight:700,margin:"20px 0 7px"}}>{authStep==="code"?"Authenticator code":"Admin password"}</label><input style={input} type={authStep==="code"?"text":"password"} value={authStep==="code"?authCode:password} onChange={e=>authStep==="code"?setAuthCode(e.target.value.replace(/\\D/g,"").slice(0,6)):setPassword(e.target.value)} required/>{loginError&&<p style={{color:"#b42318",fontSize:13}}>{loginError}</p>}<button style={{marginTop:16,width:"100%",padding:13,border:0,borderRadius:10,background:NAVY,color:"#fff",fontWeight:800,cursor:"pointer"}}> {authStep==="code"?"Verify code":"Sign in"} </button></form></main>;
 return <main style={{minHeight:"100vh",background:"#f4f7fa",color:"#17324b",padding:"24px clamp(16px,4vw,56px) 60px"}}>
  <div style={{maxWidth:1200,margin:"0 auto"}}>
   <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",fontSize:12,color:"#718397",marginBottom:28}}><div><Link href="/admin" style={{color:NAVY,textDecoration:"none",fontWeight:800}}>VSI Administration</Link>　/　Volunteer rankings</div><div style={{display:"flex",gap:8}}><button onClick={load} style={{...input,width:"auto",cursor:"pointer"}}>Refresh</button><button onClick={logout} style={{...input,width:"auto",cursor:"pointer"}}>Log out</button></div></div>
   <header style={{background:NAVY,color:"#fff",borderRadius:20,padding:"clamp(22px,4vw,38px)",marginBottom:20}}><p style={{fontSize:11,letterSpacing:".16em",fontWeight:800,color:"#e4c98d",margin:0}}>PEOPLE & DELIVERY</p><h1 style={{fontSize:"clamp(30px,5vw,46px)",margin:"10px 0 8px",letterSpacing:"-.04em"}}>Volunteer rankings</h1><p style={{margin:0,color:"#d5e0e9",maxWidth:650,lineHeight:1.6}}>Build your own leaderboard. Choose the number of volunteers, ranking measure and reporting period, then export the results.</p></header>
   <section style={{background:"#fff",border:"1px solid #e1e8ef",borderRadius:18,padding:20,marginBottom:18}}>
    <h2 style={{fontSize:16,color:NAVY,margin:"0 0 16px"}}>Ranking filters</h2>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(165px,1fr))",gap:14}}>
     <label style={{fontSize:12,fontWeight:800,color:"#60758a"}}>RANK BY<select value={metric} onChange={e=>setMetric(e.target.value)} style={{...input,display:"block",marginTop:7}}><option value="combined">Combined hours</option><option value="service">Service hours</option><option value="pd">Professional development</option></select></label>
     <label style={{fontSize:12,fontWeight:800,color:"#60758a"}}>SHOW<select value={limit} onChange={e=>setLimit(e.target.value)} style={{...input,display:"block",marginTop:7}}><option value="5">Top 5</option><option value="10">Top 10</option><option value="15">Top 15</option><option value="20">Top 20</option><option value="25">Top 25</option><option value="50">Top 50</option><option value="all">All volunteers</option></select></label>
     <label style={{fontSize:12,fontWeight:800,color:"#60758a"}}>FROM DATE<input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={{...input,display:"block",marginTop:7}}/></label>
     <label style={{fontSize:12,fontWeight:800,color:"#60758a"}}>TO DATE<input type="date" value={to} onChange={e=>setTo(e.target.value)} max={today()} style={{...input,display:"block",marginTop:7}}/></label>
     <label style={{fontSize:12,fontWeight:800,color:"#60758a"}}>FIND VOLUNTEER<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search a name…" style={{...input,display:"block",marginTop:7}}/></label>
    </div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginTop:16}}><span style={{fontSize:12,color:"#718397"}}>{rows.length} volunteers shown · Matthews Lungu excluded</span><div style={{display:"flex",gap:8}}><button onClick={()=>{setMetric("combined");setLimit("20");setFrom("2026-09-01");setTo("");setQuery("")}} style={{...input,width:"auto",cursor:"pointer"}}>Reset filters</button><button onClick={exportCsv} style={{...input,width:"auto",background:NAVY,color:"#fff",borderColor:NAVY,fontWeight:800,cursor:"pointer"}}>Export CSV</button></div></div>
   </section>
   {error&&<p style={{background:"#fff0f0",color:"#a32626",padding:12,borderRadius:10}}>{error}</p>}
   <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:18}}>
    {[["Service hours",totals.service],["Professional development",totals.pd],["Combined hours",totals.total]].map(([label,value])=><div key={label} style={{background:"#fff",border:"1px solid #e1e8ef",borderRadius:15,padding:18}}><div style={{fontSize:11,color:"#718397",fontWeight:800,textTransform:"uppercase"}}>{label}</div><div style={{fontSize:26,color:NAVY,fontWeight:850,marginTop:8,fontVariantNumeric:"tabular-nums"}}>{fmt(value)}</div></div>)}
   </section>
   <section style={{background:"#fff",border:"1px solid #e1e8ef",borderRadius:18,overflow:"hidden"}}>
    <div style={{padding:18,borderBottom:"1px solid #e8edf2",display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><div><h2 style={{margin:0,color:NAVY,fontSize:18}}>Leaderboard</h2><p style={{margin:"5px 0 0",fontSize:12,color:"#718397"}}>Sorted by {metric==="pd"?"professional-development":metric==="service"?"service":"combined"} hours, highest first.</p></div><span style={{fontSize:11,color:"#718397",alignSelf:"center"}}>{loading?"Refreshing…":"Verified activity records"}</span></div>
    <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",minWidth:650,fontSize:13}}><thead><tr style={{background:"#f7f9fb",color:"#718397",textAlign:"left"}}>{["RANK","VSI ID","VOLUNTEER","SERVICE HOURS","PROFESSIONAL DEVELOPMENT","TOTAL","PROFILE"].map(x=><th key={x} style={{padding:"13px 16px",fontSize:10,letterSpacing:".08em"}}>{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.name} style={{borderTop:"1px solid #edf1f5"}}><td style={{padding:"14px 16px",fontWeight:850,color:NAVY}}>{i+1}</td><td style={{padding:"14px 16px",fontWeight:750,color:"#52677b"}}>{r.volunteerId||"—"}</td><td style={{padding:"14px 16px",fontWeight:750}}>{r.name}</td><td style={{padding:"14px 16px",fontVariantNumeric:"tabular-nums"}}>{fmt(r.service)}</td><td style={{padding:"14px 16px",fontVariantNumeric:"tabular-nums"}}>{fmt(r.pd)}</td><td style={{padding:"14px 16px",fontWeight:850,color:NAVY,fontVariantNumeric:"tabular-nums"}}>{fmt(r.total)}</td><td style={{padding:"14px 16px"}}><Link href={`/admin/volunteers/profile/${encodeURIComponent(r.id)}`} style={{display:"inline-block",padding:"7px 11px",borderRadius:8,background:"#edf4ff",color:NAVY,textDecoration:"none",fontWeight:800,whiteSpace:"nowrap"}}>View volunteer</Link></td></tr>)}{!rows.length&&<tr><td colSpan={7} style={{padding:30,textAlign:"center",color:"#718397"}}>{loading?"Loading rankings…":"No verified volunteer hours match these filters."}</td></tr>}</tbody></table></div>
   </section>
   <p style={{fontSize:11,lineHeight:1.6,color:"#7b8b99",marginTop:16}}>Service hours are verified non-FAHR activity entries. Professional-development hours are verified FAHR-coded activity entries. Date filters apply to the activity register. Only approved, email-verified volunteers are included. Confirm that each FAHR entry qualifies as a completed VSI certification course before formal publication.</p>
  </div>
 </main>;
}
