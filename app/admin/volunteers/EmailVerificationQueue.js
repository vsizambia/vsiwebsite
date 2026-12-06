"use client";

import {useCallback,useEffect,useState} from "react";
import {usePathname} from "next/navigation";

const panel={position:"fixed",right:"22px",bottom:"22px",zIndex:1200,width:"min(440px,calc(100vw - 28px))",fontFamily:"Arial,sans-serif",color:"#102a43"};
const button={border:0,borderRadius:"999px",background:"#ffca05",color:"#062f56",padding:"13px 18px",fontWeight:900,fontSize:"12px",boxShadow:"0 8px 28px rgba(7,54,95,.2)",cursor:"pointer"};
const dateLabel=value=>{if(!value)return "Not available";const d=new Date(value);return Number.isNaN(d.getTime())?"Not available":d.toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});};

export default function EmailVerificationQueue(){
 const pathname=usePathname();
 const [open,setOpen]=useState(false),[items,setItems]=useState([]),[count,setCount]=useState(0),[loading,setLoading]=useState(false),[error,setError]=useState(""),[busyId,setBusyId]=useState(null),[notice,setNotice]=useState("");
 const refresh=useCallback(async()=>{if(pathname!=="/admin/volunteers")return;setLoading(true);setError("");try{const r=await fetch("/api/admin/volunteer-verification",{cache:"no-store"});const d=await r.json();if(r.status===401){setItems([]);setCount(0);return;}if(!r.ok)throw new Error(d.error||"Unable to load unverified applications.");setItems(d.applications||[]);setCount(Number(d.count||0));}catch(e){setError(e.message);}finally{setLoading(false);}},[pathname]);
 useEffect(()=>{refresh();},[refresh]);
 if(pathname!=="/admin/volunteers")return null;
 async function removeApplicant(item){if(!window.confirm("Permanently delete the unverified application for "+item.full_name+" ("+item.email+")? This cannot be undone. The applicant will need to apply again."))return;setBusyId(item.id);setNotice("");setError("");try{const r=await fetch("/api/admin/volunteer-verification",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({applicationId:item.id})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to delete application.");setNotice("The unverified application for "+item.full_name+" was deleted.");await refresh();}catch(e){setError(e.message);}finally{setBusyId(null);}}
 async function resend(item){setBusyId(item.id);setNotice("");setError("");try{const r=await fetch("/api/admin/volunteer-verification",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({applicationId:item.id})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to resend verification email.");setNotice("A new verification email has been sent to "+item.email+".");await refresh();}catch(e){setError(e.message);}finally{setBusyId(null);}}
 return <div style={panel}>
  {open&&<section aria-label="Awaiting email verification" style={{marginBottom:"12px",background:"#fff",border:"1px solid #d9e2ec",borderRadius:"18px",boxShadow:"0 18px 55px rgba(7,54,95,.2)",overflow:"hidden"}}>
   <header style={{background:"#07365f",color:"#fff",padding:"17px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:"12px"}}>
    <div><div style={{fontSize:"10px",fontWeight:900,letterSpacing:".12em",color:"#ffda4a"}}>VOLUNTEER RECRUITMENT</div><strong style={{display:"block",fontSize:"17px",marginTop:"4px"}}>Awaiting email verification</strong><span style={{fontSize:"11px",color:"#d5e2ee"}}>{count} applicant{count===1?"":"s"} not yet verified</span></div>
    <button type="button" onClick={()=>setOpen(false)} aria-label="Close verification list" style={{border:0,background:"transparent",color:"#fff",fontSize:"22px",cursor:"pointer"}}>×</button>
   </header>
   <div style={{padding:"14px",maxHeight:"min(62vh,520px)",overflowY:"auto"}}>
    {notice&&<p role="status" style={{margin:"0 0 10px",padding:"10px",background:"#eaf7ef",color:"#17633b",borderRadius:"9px",fontSize:"12px"}}>{notice}</p>}
    {error&&<p role="alert" style={{margin:"0 0 10px",padding:"10px",background:"#fff0f0",color:"#9b2929",borderRadius:"9px",fontSize:"12px"}}>{error}</p>}
    {loading?<p style={{fontSize:"13px",color:"#627d98"}}>Loading applicants…</p>:items.length===0?<p style={{fontSize:"13px",color:"#627d98",lineHeight:1.5}}>There are no applicants currently awaiting email verification.</p>:items.map(item=><article key={item.id} style={{padding:"12px 0",borderBottom:"1px solid #edf1f5"}}>
     <strong style={{display:"block",fontSize:"13px",color:"#102a43"}}>{item.full_name}</strong>
     <a href={"mailto:"+item.email} style={{display:"block",fontSize:"12px",color:"#0b5f8a",marginTop:"3px",overflowWrap:"anywhere"}}>{item.email}</a>
     <div style={{fontSize:"10px",color:"#829ab1",marginTop:"5px"}}>Applied: {dateLabel(item.created_at)} · {item.link_status}</div>
     <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"8px",marginTop:"9px"}}>
      <span style={{fontSize:"10px",color:item.link_status==="Link active"?"#17633b":"#8a6200",fontWeight:800}}> {item.link_status==="Link active"?"Active link":"Needs a new link"}</span>
      <div style={{display:"flex",gap:"6px",flexWrap:"wrap",justifyContent:"flex-end"}}><button type="button" disabled={busyId===item.id} onClick={()=>resend(item)} style={{border:"1px solid #c5d9e9",background:"#f4f8fb",color:"#0b4678",borderRadius:"8px",padding:"8px 10px",fontSize:"11px",fontWeight:850,cursor:busyId===item.id?"wait":"pointer",opacity:busyId===item.id ? .6 : 1}}>{busyId===item.id?"Working…":"Resend"}</button><button type="button" disabled={busyId===item.id} onClick={()=>removeApplicant(item)} style={{border:"1px solid #efb8c5",background:"#fff5f6",color:"#a61b3a",borderRadius:"8px",padding:"8px 10px",fontSize:"11px",fontWeight:850,cursor:busyId===item.id?"wait":"pointer",opacity:busyId===item.id ? .6 : 1}}>Delete</button></div>
     </div>
    </article>)}
    <button type="button" onClick={refresh} disabled={loading} style={{marginTop:"12px",border:"1px solid #d5dde5",background:"#fff",color:"#52606d",borderRadius:"8px",padding:"8px 12px",fontSize:"11px",fontWeight:800,cursor:"pointer"}}>Refresh list</button>
   </div>
  </section>}
  <button type="button" onClick={()=>{setOpen(v=>!v);if(!open)refresh();}} style={button}>Email verification · {count}</button>
 </div>;
}
