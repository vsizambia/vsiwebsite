"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import styles from "./dashboard.module.css";

const groups=[
  {label:"WORKSPACE",items:[
    ["Overview","/admin"],
  ]},
  {label:"PROGRAMMES & IMPACT",items:[
    ["Activity Register","/admin/activities"],
    ["Record Activity","/admin/activities/add"],
    ["Impact & Evidence","/admin/impact"],
    ["Performance","/admin/performance"],
    ["2026 Historical Catalogue","/admin/activity-catalogue"],
    ["2027 VSI Activity Catalogue","/admin/activity-catalogue-2027"],
    ["2027 Annual Work Plan & Calendar","/admin/work-plan-2027"],
    ["VSI 2027 Collaborative Activities","/admin/collaborative-plan-2027"],
    ["Events","/admin/events"],
    ["Event Registrations","/admin/event-registrations"],
  ]},
  {label:"PEOPLE",items:[
    ["Volunteers","/admin/volunteers"],
    ["Volunteer Rankings","/admin/volunteer-rankings"],
    ["Volunteer Portal","/volunteer/portal"],
    ["Recruitment","/admin/recruitment"],
  ]},
  {label:"FINANCE & RESOURCES",items:[
    ["Volunteer Finance","/admin/volunteer-finance"],
    ["Generosity & Donations","/admin/generosity"],
  ]},
  {label:"COMMUNICATIONS",items:[
    ["News Publishing","/admin/news"],
    ["Website Manager","/admin/website-manager"],
    ["Website Navigation","/admin/website-chrome"],
    ["Media Library","/admin/media-library"],
    ["E-Learning","/elearning"],
  ]},
  {label:"GOVERNANCE",items:[
    ["Data Protection","/admin/data-protection"],
  ]},
];

const metricCards=[
  {title:"Approved volunteers",path:"volunteers",key:"approved",tone:"blue"},
  {title:"Pending review (verified)",path:"volunteers",key:"pending",tone:"amber"},
  {title:"Awaiting email verification",path:"volunteers",key:"awaitingEmailVerification",tone:"amber"},
  {title:"People reached",path:"impact",key:"people",tone:"green"},
  {title:"Activities recorded",path:"impact",key:"activities",tone:"violet"},
  {title:"Verified volunteer hours",path:"volunteers",key:"verifiedHours",tone:"blue",hours:true},
  {title:"Upcoming events",path:"events",key:"upcoming",tone:"green"},
];

function number(value){return Number(value||0).toLocaleString("en-ZM",{maximumFractionDigits:2})}
function money(value){return "ZMW "+number(value)}

export default function AdminDashboard(){
  const[authenticated,setAuthenticated]=useState(false);
  const[checking,setChecking]=useState(true);
  const[authStep,setAuthStep]=useState("password");
  const[password,setPassword]=useState("");
  const[authCode,setAuthCode]=useState("");
  const[error,setError]=useState("");
  const[summary,setSummary]=useState(null);
  const[summaryLoading,setSummaryLoading]=useState(false);
  const[menuOpen,setMenuOpen]=useState(false);

  async function checkSession(){
    try{const r=await fetch("/api/admin/volunteers",{cache:"no-store"});setAuthenticated(r.ok)}
    catch{setAuthenticated(false)}
    finally{setChecking(false)}
  }
  useEffect(()=>{checkSession()},[]);
  async function loadSummary(){
    setSummaryLoading(true);setError("");
    try{const r=await fetch("/api/admin/dashboard",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to load dashboard summaries.");setSummary(d)}
    catch(e){setError(e.message)}
    finally{setSummaryLoading(false)}
  }
  useEffect(()=>{if(authenticated)loadSummary()},[authenticated]);
  async function login(e){
    e.preventDefault();setError("");
    try{
      const payload=authStep==="code"?{code:authCode}:{password};
      const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to sign in.");
      if(d.requiresAuthenticator){setAuthStep("code");setAuthCode("");return}
      setPassword("");setAuthCode("");setAuthenticated(true);
    }catch(e){setError(e.message)}
  }
  async function logout(){
    await fetch("/api/admin/login",{method:"DELETE"});
    setAuthenticated(false);setAuthStep("password");setPassword("");setAuthCode("");setSummary(null);
  }

  const metrics=useMemo(()=>metricCards.map(item=>{
    const value=summary?.[item.path]?.[item.key];
    return {...item,value:value===undefined?null:item.hours?Number(value).toFixed(2):number(value)};
  }),[summary]);

  if(checking)return <main className={styles.center}><div className={styles.loading}>Loading VSI workspace…</div></main>;
  if(!authenticated)return <main className={styles.loginPage}><section className={styles.loginShell}><div className={styles.logo}>VSI</div><p className={styles.eyebrow}>SECURE ADMIN ACCESS</p><h1>VSI Administration</h1><p className={styles.loginIntro}>{authStep==="code"?"Enter the 6-digit code from your Authenticator app to continue.":"Sign in to open the VSI dashboard and administration workspace."}</p><form onSubmit={login} className={styles.form}>{authStep==="password"?<><label htmlFor="admin-password">Admin password</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></>:<><label htmlFor="admin-auth-code">Authenticator code</label><input id="admin-auth-code" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" value={authCode} onChange={e=>setAuthCode(e.target.value.replace(/\D/g,"").slice(0,6))} required autoFocus/></>}{error&&<div className={styles.error}>{error}</div>}<button type="submit">{authStep==="code"?"Verify code":"Sign in"}</button>{authStep==="code"&&<button type="button" className={styles.back} onClick={()=>{setAuthStep("password");setAuthCode("");setError("")}}>Back to password</button>}</form></section></main>;

  const gender=summary?.impact?.gender||{boys:0,girls:0,men:0,women:0};
  const genderTotal=gender.boys+gender.girls+gender.men+gender.women;
  const genderParts=[{key:"boys",label:"Boys",value:gender.boys,color:"#003566"},{key:"girls",label:"Girls",value:gender.girls,color:"#ffc300"},{key:"men",label:"Men",value:gender.men,color:"#3c6997"},{key:"women",label:"Women",value:gender.women,color:"#75a9c9"}];
  let genderCursor=0;
  const genderGradient=genderTotal?`conic-gradient(${genderParts.map(part=>{const start=genderCursor;genderCursor+=part.value/genderTotal*100;return `${part.color} ${start}% ${genderCursor}%`}).join(",")})`:"conic-gradient(#e7edf1 0% 100%)";

  return <div className={styles.workspace}>
    <aside className={`${styles.sidebar} ${menuOpen?styles.sidebarOpen:""}`}>
      <Link href="/admin" className={styles.brand} aria-label="VSI Admin Workspace"><img src="/images/VSI%20LOGO%20white.png" alt="Visionary Students Initiative" className={styles.brandLogo}/></Link>
      <div className={styles.navScroll}>{groups.map(group=><section className={styles.navGroup} key={group.label}><p>{group.label}</p>{group.items.map(([label,href])=><Link key={href} href={href} onClick={()=>setMenuOpen(false)} className={href==="/admin"?styles.activeLink:styles.navLink}>{label}</Link>)}</section>)}</div>
      <div className={styles.sidebarBottom}><span className={styles.secureDot}/> Secure administration session</div>
    </aside>
    {menuOpen&&<button className={styles.scrim} aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}
    <main className={styles.main}>
      <header className={styles.topbar}><button className={styles.menuButton} onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle navigation">Menu</button><div className={styles.breadcrumb}>VSI <span>/</span> Dashboard</div><div className={styles.topActions}><span className={styles.session}><i/> Secure session</span><button onClick={loadSummary} disabled={summaryLoading}>{summaryLoading?"Refreshing…":"Refresh"}</button><button className={styles.logout} onClick={logout}>Log out</button></div></header>
      <div className={styles.content}>
        <section className={styles.welcome}><div><p className={styles.eyebrow}>VISIONARY STUDENTS INITIATIVE</p><h1>Good to see you.</h1><p>Your organisation at a glance. Choose a workspace from the sidebar to get things done.</p></div><div className={styles.welcomeMark}>VSI<span>Empowering students.<br/>Building a better Zambia.</span></div></section>
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>ORGANISATIONAL OVERVIEW</p><h2>Dashboard summary</h2></div><span className={styles.liveLabel}><i/> Live data</span></div>
        {error&&<div className={styles.errorBanner}>{error}<button onClick={loadSummary}>Try again</button></div>}
        <section className={styles.metrics}>{metrics.map(item=><Link href={item.path==="volunteers"?"/admin/volunteers":item.path==="impact"?"/admin/impact":"/admin/events"} key={item.title} className={`${styles.metricCard} ${styles[item.tone]}`}><span className={styles.metricTitle}>{item.title}</span><strong>{summaryLoading||item.value===null?"—":item.value}</strong><small>View details</small></Link>)}</section>
        <section className={styles.genderPanel}><div className={styles.panelHeading}><div><p className={styles.eyebrow}>PEOPLE REACHED</p><h2>Gender breakdown</h2></div><Link href="/admin/impact">Impact records</Link></div>{genderTotal>0?<div className={styles.genderContent}><div className={styles.donut} style={{background:genderGradient}} role="img" aria-label={`Gender breakdown: ${gender.boys} boys, ${gender.girls} girls, ${gender.men} men and ${gender.women} women`}><div><strong>{number(genderTotal)}</strong><span>Recorded</span></div></div><div className={styles.genderLegend}>{genderParts.map(part=><div className={styles.genderLegendItem} key={part.key}><span><i style={{background:part.color}}/>{part.label}</span><strong>{summaryLoading?"—":number(part.value)}</strong></div>)}<p>Only separately recorded gender figures are included. Older records without these fields are not estimated.</p></div></div>:<div className={styles.genderEmpty}><strong>{summaryLoading?"Loading gender figures…":"No disaggregated figures recorded yet"}</strong><p>The overall people-reached total remains available above. Add boys, girls, men and women figures to an impact record when that information has been collected. Older records are not estimated.</p></div>}</section>
        <section className={styles.lowerGrid}>
          <div className={styles.panel}><div className={styles.panelHeading}><div><p className={styles.eyebrow}>QUICK ACCESS</p><h2>Frequently used</h2></div></div><div className={styles.quickLinks}><Link href="/admin/volunteers"><div><strong>Manage volunteers</strong><small>Applications, profiles and assignments</small></div></Link><Link href="/admin/activities"><div><strong>Review activity register</strong><small>Verify service entries and hours</small></div></Link><Link href="/admin/impact"><div><strong>Update impact records</strong><small>Programme results and evidence</small></div></Link><Link href="/admin/activity-catalogue-2027"><div><strong>2027 VSI Activity Catalogue</strong><small>Independent 2027 programmes, projects and activities</small></div></Link><Link href="/admin/work-plan-2027"><div><strong>2027 Annual Work Plan &amp; Calendar</strong><small>Approved targets, event scheduling and Gantt chart</small></div></Link><Link href="/admin/collaborative-plan-2027"><div><strong>VSI 2027 Collaborative Activities – Quarterly Implementation Plan</strong><small>DEC, FIC and WHO Zambia partnership activities and annual targets</small></div></Link><Link href="/admin/events"><div><strong>Manage events</strong><small>Events and participant registrations</small></div></Link></div></div>
          <div className={styles.panel}><div className={styles.panelHeading}><div><p className={styles.eyebrow}>FINANCE SNAPSHOT</p><h2>Volunteer finance</h2></div><Link href="/admin/volunteer-finance">Open finance</Link></div><div className={styles.financeRows}><div><span>Membership received</span><strong>{summary?money(summary.finance?.membershipPaid):"—"}</strong></div><div><span>Outstanding balances</span><strong>{summary?money(summary.finance?.outstanding):"—"}</strong></div><div><span>Volunteer donations</span><strong>{summary?money(summary.finance?.donations):"—"}</strong></div><div><span>Total spent</span><strong>{summary?money(summary.finance?.totalSpent):"—"}</strong></div></div><p className={styles.note}>These figures reflect the existing volunteer finance records.</p></div>
        </section>
        <footer className={styles.footer}>Visionary Students Initiative <span>·</span> Internal administration workspace</footer>
      </div>
    </main>
  </div>;
}
