"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {SiteFooter,SiteHeader} from "../../components/SiteChrome";
import base from "../volunteers/admin.module.css";
import styles from "./work-plan.module.css";
import {ECZ_2026_LOCATION_HIERARCHY} from "../../data/ecz-2026-location-hierarchy";

const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function activityColour(code){let hash=0;for(const ch of String(code||""))hash=(hash*31+ch.charCodeAt(0))>>>0;const hue=hash%360;return "hsl("+hue+" 82% 34%)"}
function buildActivityColours(items){return Object.fromEntries([...new Set(items.map(a=>a.activity_code).filter(Boolean))].map(code=>[code,activityColour(code)]))}
const emptyEvent={activityCode:"",eventTitle:"",internalNotes:"",needsAssessment:"",resourceAssessment:"",startDate:"",endDate:"",startTime:"",endTime:"",venue:"",province:"",district:"",constituency:"",ward:"",deliveryMethod:"",responsibleTeam:"",targetParticipants:"",targetFemaleChildren:"",targetMaleChildren:"",targetFemaleYouth:"",targetMaleYouth:"",targetFemaleAdults:"",targetMaleAdults:"",partnerNames:"",implementationStatus:"planned",publicVisible:false,publicApproved:false,publicTitle:"",publicSummary:"",publicDescription:"",publicVenue:"",publicLocation:"",publicDeliveryMethod:"",publicPartnerNames:"",publicContact:""};
const statusLabel={planned:"Planned",approved:"Approved",in_progress:"In progress",completed:"Completed",delayed:"Delayed",cancelled:"Cancelled"};
function dateLabel(value){if(!value)return "Not scheduled";const raw=String(value).trim();const datePart=raw.slice(0,10);if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(datePart))return "Date unavailable";const [year,month,day]=datePart.split("-").map(Number);const date=new Date(year,month-1,day);if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)return "Date unavailable";return date.toLocaleDateString("en-ZM",{day:"2-digit",month:"short",year:"numeric"});}
function weekOf(value){const d=new Date(value+"T00:00:00");const start=new Date(2027,0,1);return Math.max(0,Math.min(52,Math.floor((d-start)/604800000)));}
function quarterFor(index,scale){return scale==="month"?Math.floor(index/3):Math.min(3,Math.floor(index/13));}

export default function WorkPlan2027(){
 const [activities,setActivities]=useState([]),[events,setEvents]=useState([]),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(""),[tab,setTab]=useState("plan"),[modal,setModal]=useState(null),[form,setForm]=useState(emptyEvent),[search,setSearch]=useState(""),[scale,setScale]=useState("month"),[collapsed,setCollapsed]=useState({}),[editingPlan,setEditingPlan]=useState(null),[planSaving,setPlanSaving]=useState(false);
 async function load(){
  setLoading(true);setError("");
  try{const r=await fetch("/api/admin/work-plan-2027",{cache:"no-store"}),d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to load the 2027 Work Plan.");setActivities(d.activities||[]);setEvents(d.events||[]);}
  catch(e){setError(e.message)}finally{setLoading(false)}
 }
 useEffect(()=>{load()},[]);
 const filteredEvents=useMemo(()=>events.filter(e=>[e.event_title,e.activity_code,e.activity,e.programme,e.venue,e.district,e.responsible_team].join(" ").toLowerCase().includes(search.toLowerCase())),[events,search]);
 const groups=useMemo(()=>{
  const map=new Map();
  for(const a of activities){const key=[a.directorate,a.programme_code,a.project_code].join("|");if(!map.has(key))map.set(key,{key,directorate:a.directorate,programme:a.programme,programmeCode:a.programme_code,project:a.project,projectCode:a.project_code,activities:[]});map.get(key).activities.push(a);}
  return [...map.values()];
 },[activities]);
 function openAdd(){setForm({...emptyEvent,activityCode:activities[0]?.activity_code||""});setModal({mode:"add"});setError("")}
 function openEdit(e){setForm({id:e.id,activityCode:e.activity_code,eventTitle:e.event_title||"",internalNotes:e.internal_notes||"",needsAssessment:e.needs_assessment||"",resourceAssessment:e.resource_assessment||"",startDate:e.start_date?String(e.start_date).slice(0,10):"",endDate:e.end_date?String(e.end_date).slice(0,10):"",startTime:e.start_time?String(e.start_time).slice(0,5):"",endTime:e.end_time?String(e.end_time).slice(0,5):"",venue:e.venue||"",province:e.province||"",district:e.district||"",constituency:e.constituency||"",ward:e.ward||"",deliveryMethod:e.delivery_method||"",responsibleTeam:e.responsible_team||"",targetParticipants:e.target_participants??"",targetFemaleChildren:e.target_female_children??"",targetMaleChildren:e.target_male_children??"",targetFemaleYouth:e.target_female_youth??"",targetMaleYouth:e.target_male_youth??"",targetFemaleAdults:e.target_female_adults??"",targetMaleAdults:e.target_male_adults??"",partnerNames:(e.partner_names||[]).join("\n"),implementationStatus:e.implementation_status||"planned",publicVisible:!!e.public_visible,publicApproved:!!e.public_approved,publicTitle:e.public_title||"",publicSummary:e.public_summary||"",publicDescription:e.public_description||"",publicVenue:e.public_venue||"",publicLocation:e.public_location||"",publicDeliveryMethod:e.public_delivery_method||"",publicPartnerNames:(e.public_partner_names||[]).join("\n"),publicContact:e.public_contact||""});setModal({mode:"edit"});setError("")}
 async function save(e){
  e.preventDefault();setSaving(true);setError("");
  try{const payload={...form,partnerNames:form.partnerNames,publicPartnerNames:form.publicPartnerNames};const r=await fetch("/api/admin/work-plan-2027",{method:modal.mode==="add"?"POST":"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}),d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to save event.");setModal(null);await load();}
  catch(e){setError(e.message)}finally{setSaving(false)}
 }
 async function archive(e){if(!window.confirm("Archive this event? It will be removed from the public calendar and retained in the database as an archived record."))return;try{const r=await fetch("/api/admin/work-plan-2027",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:e.id})}),d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to archive event.");await load()}catch(err){setError(err.message)}}
 function setField(key,value){setForm(old=>({...old,[key]:value}))}
 function beginPlanEdit(activity){
  setError("");
  setEditingPlan({activityCode:activity.activity_code,annualTarget:activity.annual_target||"",quarterlyFocus:{Q1:activity.quarterly_focus?.Q1||"",Q2:activity.quarterly_focus?.Q2||"",Q3:activity.quarterly_focus?.Q3||"",Q4:activity.quarterly_focus?.Q4||""}});
 }
 async function savePlanEdit(){
  if(!editingPlan)return;
  setPlanSaving(true);setError("");
  try{
   const r=await fetch("/api/admin/work-plan-2027",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"update_plan",...editingPlan})});
   const d=await r.json();
   if(!r.ok)throw new Error(d.error||"Unable to update annual target.");
   setActivities(old=>old.map(a=>a.activity_code===d.activity.activity_code?{...a,...d.activity}:a));
   setEditingPlan(null);
  }catch(e){setError(e.message)}finally{setPlanSaving(false)}
 }
 const publicCount=events.filter(e=>e.public_visible&&e.public_approved).length;
 const scheduledCount=events.filter(e=>e.start_date).length;
 const activityColours=useMemo(()=>buildActivityColours(activities),[activities]);
 const unitCount=scale==="month"?12:53;
 const units=scale==="month"?months:Array.from({length:53},(_,i)=>"W"+String(i+1).padStart(2,"0"));
 const gridStyle={gridTemplateColumns:`260px repeat(${unitCount},minmax(${scale==="month"?"55px":"24px"},1fr))`};
 function eventSpan(e){
  const startDate=e.start_date?String(e.start_date).slice(0,10):"";
  if(!/^202[7]-\d{2}-\d{2}$/.test(startDate))return null;
  const endDate=e.end_date?String(e.end_date).slice(0,10):startDate;
  const startParts=startDate.split("-").map(Number);
  const endParts=endDate.split("-").map(Number);
  const startDay=new Date(Date.UTC(startParts[0],startParts[1]-1,startParts[2]));
  const endDay=new Date(Date.UTC(endParts[0],endParts[1]-1,endParts[2]));
  if(Number.isNaN(startDay.getTime())||Number.isNaN(endDay.getTime())||endDay<startDay)return null;
  const start=scale==="month"?startParts[1]-1:weekOf(startDate);
  const end=scale==="month"?endParts[1]-1:weekOf(endDate);
  const visibleStart=Math.max(0,start);
  const visibleEnd=Math.min(unitCount-1,end);
  if(visibleEnd<visibleStart)return null;
  return {start:visibleStart,span:visibleEnd-visibleStart+1};
 }
 return <><SiteHeader ctaLabel="Admin Dashboard" ctaHref="/admin"/><main className={base.page}><div className={base.shell}>
  <div className={base.topline}><span>VSI IMS <b>/</b> 2027 Annual Work Plan &amp; Activity Calendar</span><div><span className={base.connected}><i/> Separate 2027 workspace</span><button onClick={load}>Refresh ↻</button></div></div>
  <section className={base.hero}><div><h1>2027 Annual Work Plan</h1></div><div className={base.heroOrb}>27</div></section>
  <div className={styles.workspace}>
   <div className={styles.stats}>
    <div className={styles.stat}><small>WORK PLAN ACTIVITIES</small><strong>{activities.length}</strong><span>Approved annual activities</span></div>
    <div className={styles.stat}><small>SCHEDULED EVENTS</small><strong>{scheduledCount}</strong><span>Event records with dates</span></div>
    <div className={styles.stat}><small>EVENT RECORDS</small><strong>{events.length}</strong><span>Including unscheduled drafts</span></div>
    <div className={styles.stat}><small>PUBLIC CALENDAR</small><strong>{publicCount}</strong><span>Approved public events</span></div>
   </div>
   <div className={styles.tabs}>
    <button className={tab==="plan"?styles.tab+" "+styles.tabActive:styles.tab} onClick={()=>setTab("plan")}>Annual Work Plan</button>
    <button className={tab==="schedule"?styles.tab+" "+styles.tabActive:styles.tab} onClick={()=>setTab("schedule")}>Activity Scheduling</button>
    <button className={tab==="gantt"?styles.tab+" "+styles.tabActive:styles.tab} onClick={()=>setTab("gantt")}>Gantt Chart</button>
    <Link href="/calendar/2027" className={styles.publicLink}>Open public calendar ↗</Link>
   </div>
   {error&&<div className={styles.error}>{error}</div>}
   {loading?<div className={styles.empty}>Loading the 2027 Work Plan…</div>:tab==="plan"?<section className={styles.panel}>
    <div className={styles.panelHead}><div><h2>Approved annual targets</h2><p>26 activities across the two selected directorates and seven programmes.</p></div><span className={styles.status}>Targets approved</span></div>
    <div className={styles.panelBody}><div className={styles.note}>Annual targets and quarterly priorities are read-only in this workspace. Individual event dates, venues, participant targets, teams and partners are entered later, after needs and resource assessments.</div>
     {groups.map(g=><section className={styles.group} key={g.key}><div className={styles.groupHead}><strong>{g.directorate}</strong><span>{g.programmeCode} · {g.programme} · {g.projectCode} · {g.project}</span></div><div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Activity code</th><th>Activity</th><th>Approved annual target</th><th>Strategic alignment</th><th>Q1 priority</th><th>Q2 priority</th><th>Q3 priority</th><th>Q4 priority</th><th>Actions</th></tr></thead><tbody>{g.activities.map(a=>{const editing=editingPlan?.activityCode===a.activity_code;return <tr key={a.activity_code}><td><code>{a.activity_code}</code></td><td><strong>{a.activity}</strong></td><td>{editing?<textarea className={styles.planInput} aria-label={"Annual target for "+a.activity} value={editingPlan.annualTarget} onChange={e=>setEditingPlan(old=>({...old,annualTarget:e.target.value}))}/>:a.annual_target}</td><td className={styles.quarter}><small><strong>SDGs:</strong> {a.sdgs||"—"}<br/><strong>AU Agenda 2063:</strong> {a.au_agenda_2063||"—"}<br/><strong>Zambia 8NDP:</strong> {a.zambia_8ndp_alignment||"—"}</small></td>{["Q1","Q2","Q3","Q4"].map(q=><td className={styles.quarter} key={q}>{editing?<textarea className={styles.planInput} aria-label={q+" priority for "+a.activity} value={editingPlan.quarterlyFocus[q]} onChange={e=>setEditingPlan(old=>({...old,quarterlyFocus:{...old.quarterlyFocus,[q]:e.target.value}}))}/>:a.quarterly_focus?.[q]||<span className={styles.muted}>—</span>}</td>)}<td>{editing?<div className={styles.planActions}><button type="button" className={styles.primary} disabled={planSaving} onClick={savePlanEdit}>{planSaving?"Saving…":"Save"}</button><button type="button" className={styles.secondary} disabled={planSaving} onClick={()=>setEditingPlan(null)}>Cancel</button></div>:<button type="button" className={styles.secondary} onClick={()=>beginPlanEdit(a)}>Edit</button>}</td></tr>})}</tbody></table></div></section>)}
    </div>
   </section>:tab==="schedule"?<section className={styles.panel}>
    <div className={styles.panelHead}><div><h2>Individual activity events</h2><p>Create event records only when implementation needs have been assessed.</p></div><button className={styles.primary} onClick={openAdd}>+ Add activity event</button></div>
    <div className={styles.panelBody}><div className={styles.toolbar}><input className={styles.search} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search event, activity, location or team"/><span className={styles.muted}>{filteredEvents.length} event records</span></div>
     {filteredEvents.length===0?<div className={styles.empty}>No individual events have been scheduled yet. Annual targets remain in place; add an event when needs have been assessed.</div>:<div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Event</th><th>Catalogue activity</th><th>Date</th><th>Location</th><th>Responsible team</th><th>Status</th><th>Public</th><th>Actions</th></tr></thead><tbody>{filteredEvents.map(e=><tr key={e.id}><td><strong>{e.event_title}</strong><br/><span className={styles.muted}>Event #{e.id}</span></td><td><code>{e.activity_code}</code><br/>{e.activity}</td><td>{dateLabel(e.start_date)}{e.end_date&&e.end_date!==e.start_date?<><br/>to {dateLabel(e.end_date)}</>:null}</td><td>{[e.venue,e.ward,e.constituency,e.district,e.province].filter(Boolean).join(", ")||"Not assessed"}</td><td>{e.responsible_team||"Not assigned"}</td><td><span className={styles.status} style={{background:e.implementation_status==="completed"?"#e5f6ec":e.implementation_status==="in_progress"?"#fff6dc":e.implementation_status==="delayed"?"#fde8e8":e.implementation_status==="cancelled"?"#eef1f4":"#edf4fa",color:e.implementation_status==="completed"?"#167447":e.implementation_status==="in_progress"?"#946200":e.implementation_status==="delayed"?"#a32d2d":"#486581"}}>{statusLabel[e.implementation_status]||e.implementation_status}</span></td><td>{e.public_visible&&e.public_approved?<span className={styles.status_completed}>Published</span>:<span className={styles.muted}>Not published</span>}</td><td><button className={styles.secondary} onClick={()=>openEdit(e)}>Edit</button> <button className={styles.danger} onClick={()=>archive(e)}>Archive</button></td></tr>)}</tbody></table></div>}
    </div>
   </section>:<section className={styles.panel}>
    <div className={styles.panelHead}><div><h2>2027 implementation Gantt</h2><p>Annual activity priorities and scheduled events. Unscheduled event records do not receive invented dates.</p></div><div className={styles.scale}><button className={scale==="month"?styles.scaleActive:""} onClick={()=>setScale("month")}>Monthly</button><button className={scale==="week"?styles.scaleActive:""} onClick={()=>setScale("week")}>Weekly</button></div></div>
    <div className={styles.panelBody}><div className={styles.note}>Each catalogue activity has its own consistent colour across the public calendar and Gantt views. Event status remains available in the event register. Event bars appear only after actual dates have been entered.</div>
     <div className={styles.timelineWrap}><div className={styles.timeline}>
      <div className={styles.timelineHeader} style={gridStyle}><div>Directorate / programme / activity</div>{units.map((u,i)=><div key={i}>{u}</div>)}</div>
      {groups.map(g=><div key={g.key}>
       <div className={styles.timelineRow} style={gridStyle}><div className={styles.timelineName}><strong>{g.directorate}</strong><br/>{g.programmeCode} · {g.programme}</div>{units.map((u,i)=><div className={styles.timelineCell} key={i}/>)}</div>
       {g.activities.map(a=><div key={a.activity_code}>
        <div className={styles.timelineRow} style={gridStyle}><div className={styles.timelineName}><code>{a.activity_code}</code><br/>{a.activity}</div>{units.map((u,i)=>{const q="Q"+(quarterFor(i,scale)+1);return <div key={i} className={styles.timelineCell+(a.quarterly_focus?.[q]?" "+styles.plannedCell:"")}/>})}</div>
        {events.filter(e=>e.activity_code===a.activity_code&&!e.archived_at).map(e=>{const pos=eventSpan(e);return <div className={styles.timelineRow} style={gridStyle} key={"event-"+e.id}><div className={styles.timelineName}>↳ {e.event_title}</div>{units.map((u,i)=><div className={styles.timelineCell} key={i}/>)}{pos&&<div className={styles.eventBar} style={{gridColumn:(pos.start+2)+" / span "+pos.span,backgroundColor:activityColours[a.activity_code]||"#1769aa",border:"1px solid rgba(0,0,0,.12)",color:"#fff"}}>{e.event_title}</div>}</div>})}
       </div>)}
      </div>)}
     </div></div>
    </div>
   </section>}
  </div>
 </div></main>
 {modal&&<div className={styles.overlay} onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><form className={styles.modal} onSubmit={save}>
  <div className={styles.modalHead}><div><p className={styles.eyebrow}>{modal.mode==="add"?"NEW EVENT RECORD":"EDIT EVENT RECORD"}</p><h2>{modal.mode==="add"?"Add activity event":"Update activity event"}</h2><p className={styles.muted}>Individual details can be added after needs assessment.</p></div><button type="button" className={styles.close} onClick={()=>setModal(null)}>×</button></div>
  <div className={styles.formGrid}>
   <label className={styles.field+" "+styles.full}>2027 catalogue activity<select value={form.activityCode} onChange={e=>setField("activityCode",e.target.value)} required><option value="">Select approved work plan activity</option>{activities.map(a=><option value={a.activity_code} key={a.activity_code}>{a.activity_code} · {a.activity}</option>)}</select></label>
   <label className={styles.field+" "+styles.full}>Event title<input value={form.eventTitle} onChange={e=>setField("eventTitle",e.target.value)} required placeholder="Enter the specific event title"/></label>
   <label className={styles.field+" "+styles.full}>Needs assessment<textarea value={form.needsAssessment} onChange={e=>setField("needsAssessment",e.target.value)} placeholder="Record the assessed need or rationale for this event"/></label>
   <label className={styles.field+" "+styles.full}>Resource assessment<textarea value={form.resourceAssessment} onChange={e=>setField("resourceAssessment",e.target.value)} placeholder="Record resource and capacity considerations"/></label>
   <div className={styles.sectionLabel}>Implementation details (complete when confirmed)</div>
   <label className={styles.field}>Start date<input type="date" value={form.startDate} onChange={e=>setField("startDate",e.target.value)}/></label>
   <label className={styles.field}>End date<input type="date" value={form.endDate} onChange={e=>setField("endDate",e.target.value)}/></label>
   <label className={styles.field}>Start time<input type="time" value={form.startTime} onChange={e=>setField("startTime",e.target.value)}/></label>
   <label className={styles.field}>End time<input type="time" value={form.endTime} onChange={e=>setField("endTime",e.target.value)}/></label>
   <label className={styles.field}>Venue<input value={form.venue} onChange={e=>setField("venue",e.target.value)} placeholder="Venue / institution"/></label>
   <label className={styles.field}>Province<select value={form.province} onChange={e=>setForm(c=>({...c,province:e.target.value,district:"",constituency:"",ward:""}))}><option value="">Select province</option>{ECZ_2026_LOCATION_HIERARCHY.map(p=><option key={p.name} value={p.name}>{p.name}</option>)}</select></label>
   <label className={styles.field}>District<input value={form.district} readOnly placeholder="Selected from constituency"/></label>
   <label className={styles.field}>Constituency<select value={form.constituency} disabled={!form.province} onChange={e=>{const constituency=e.target.value;const province=ECZ_2026_LOCATION_HIERARCHY.find(p=>p.name===form.province);const district=province?.districts.find(d=>d.constituencies.some(c=>c.name===constituency));setForm(c=>({...c,constituency,district:district?.name||"",ward:""}));}}><option value="">Select constituency</option>{ECZ_2026_LOCATION_HIERARCHY.find(p=>p.name===form.province)?.districts.flatMap(d=>d.constituencies).map(c=><option key={c.id} value={c.name}>{c.name}</option>)}</select><small>Only constituencies in the selected province are shown. District is filled automatically.</small></label>
   <label className={styles.field}>Ward<select value={form.ward} disabled={!form.constituency} onChange={e=>setField("ward",e.target.value)}><option value="">Select ward</option>{(()=>{const province=ECZ_2026_LOCATION_HIERARCHY.find(p=>p.name===form.province);const constituency=province?.districts.flatMap(d=>d.constituencies).find(c=>c.name===form.constituency);return constituency?.wards.map(w=><option key={w.id} value={w.name}>{w.name}</option>)})()}</select><small>Only wards in the selected constituency are shown.</small></label>
   <label className={styles.field}>Delivery method<select value={form.deliveryMethod} onChange={e=>setField("deliveryMethod",e.target.value)}><option value="">Select delivery method</option>{["Physical","Online","Hybrid","School-based","Community-based","Media","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
   <label className={styles.field}>Responsible team<input value={form.responsibleTeam} onChange={e=>setField("responsibleTeam",e.target.value)}/></label>
   <div className={styles.sectionLabel}>Event participant target — disaggregated by sex and age</div>
   <div className={styles.participantGrid}>
    <div className={styles.participantHeading}>Age group</div><div className={styles.participantHeading}>Female</div><div className={styles.participantHeading}>Male</div>
    <div className={styles.participantAge}>Children (0–17)</div><input aria-label="Female children" type="number" min="0" step="1" value={form.targetFemaleChildren} onChange={e=>setField("targetFemaleChildren",e.target.value)} placeholder="0"/><input aria-label="Male children" type="number" min="0" step="1" value={form.targetMaleChildren} onChange={e=>setField("targetMaleChildren",e.target.value)} placeholder="0"/>
    <div className={styles.participantAge}>Youth (18–35)</div><input aria-label="Female youth" type="number" min="0" step="1" value={form.targetFemaleYouth} onChange={e=>setField("targetFemaleYouth",e.target.value)} placeholder="0"/><input aria-label="Male youth" type="number" min="0" step="1" value={form.targetMaleYouth} onChange={e=>setField("targetMaleYouth",e.target.value)} placeholder="0"/>
    <div className={styles.participantAge}>Adults (36+)</div><input aria-label="Female adults" type="number" min="0" step="1" value={form.targetFemaleAdults} onChange={e=>setField("targetFemaleAdults",e.target.value)} placeholder="0"/><input aria-label="Male adults" type="number" min="0" step="1" value={form.targetMaleAdults} onChange={e=>setField("targetMaleAdults",e.target.value)} placeholder="0"/>
   </div>
   <div className={styles.participantTotal}><span>Total event participant target</span><strong>{["targetFemaleChildren","targetMaleChildren","targetFemaleYouth","targetMaleYouth","targetFemaleAdults","targetMaleAdults"].reduce((sum,key)=>sum+(Number(form[key])||0),0).toLocaleString()}</strong></div>
   <label className={styles.field}>Confirmed / prospective partners<textarea value={form.partnerNames} onChange={e=>setField("partnerNames",e.target.value)} placeholder="One institution per line; distinguish confirmed partners in notes"/></label>
   <label className={styles.field}>Implementation status<select value={form.implementationStatus} onChange={e=>setField("implementationStatus",e.target.value)}>{Object.entries(statusLabel).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label>
   <label className={styles.field+" "+styles.full}>Internal notes<textarea value={form.internalNotes} onChange={e=>setField("internalNotes",e.target.value)} placeholder="Internal planning notes (not published)"/></label>
   <div className={styles.sectionLabel}>Public calendar publication</div>
   <div className={styles.checkRow}><label><input type="checkbox" checked={form.publicVisible} onChange={e=>setField("publicVisible",e.target.checked)}/> Mark for public visibility</label><label><input type="checkbox" checked={form.publicApproved} onChange={e=>setField("publicApproved",e.target.checked)}/> Approve for public calendar</label></div>
   <label className={styles.field}>Public title<input value={form.publicTitle} onChange={e=>setField("publicTitle",e.target.value)} placeholder="Public-facing event title"/></label>
   <label className={styles.field}>Public summary<textarea value={form.publicSummary} onChange={e=>setField("publicSummary",e.target.value)} placeholder="Short public description"/></label>
   <label className={styles.field+" "+styles.full}>Public description<textarea value={form.publicDescription} onChange={e=>setField("publicDescription",e.target.value)} placeholder="Details approved for public release"/></label>
   <label className={styles.field}>Public venue<input value={form.publicVenue} onChange={e=>setField("publicVenue",e.target.value)} placeholder="Optional approved venue"/></label>
   <label className={styles.field}>Public location<input value={form.publicLocation} onChange={e=>setField("publicLocation",e.target.value)} placeholder="Approved location description"/></label>
   <label className={styles.field}>Public delivery method<input value={form.publicDeliveryMethod} onChange={e=>setField("publicDeliveryMethod",e.target.value)}/></label>
   <label className={styles.field}>Public partners<textarea value={form.publicPartnerNames} onChange={e=>setField("publicPartnerNames",e.target.value)} placeholder="Only partners approved for public mention"/></label>
   <label className={styles.field+" "+styles.full}>Public contact information<input value={form.publicContact} onChange={e=>setField("publicContact",e.target.value)} placeholder="Optional public contact"/></label>
  </div>
  {error&&<div className={styles.error}>{error}</div>}
  <div className={styles.modalActions}><button type="button" className={styles.secondary} onClick={()=>setModal(null)}>Cancel</button><button type="submit" className={styles.primary} disabled={saving}>{saving?"Saving…":"Save event"}</button></div>
 </form></div>}
 <SiteFooter/></>;
}
