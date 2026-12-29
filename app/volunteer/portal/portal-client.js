"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./portal.module.css";

const money = value => new Intl.NumberFormat("en-ZM",{style:"currency",currency:"ZMW",maximumFractionDigits:2}).format(Number(value)||0);
const monthLabel = value => {
  if (!value) return "—";
  const d = new Date(`${value}-01T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"UTC"}).format(d);
};
const dateLabel = value => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric",timeZone:"Africa/Lusaka"}).format(d);
};
const listValue = value => {
  if (Array.isArray(value)) return value.map(item => String(item ?? "").trim()).filter(Boolean).join(", ") || "—";
  if (value === null || value === undefined) return "—";
  if (typeof value !== "string") return String(value);
  const text = value.trim();
  if (!text) return "—";
  if ((text.startsWith("[") && text.endsWith("]")) || (text.startsWith('"') && text.endsWith('"'))) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.map(item => String(item ?? "").trim()).filter(Boolean).join(", ") || "—";
      if (typeof parsed === "string") return parsed.trim() || "—";
    } catch {}
  }
  return text;
};

export default function VolunteerPortalClient() {
  const [volunteerId,setVolunteerId] = useState("");
  const [email,setEmail] = useState("");
  const [challengeId,setChallengeId] = useState("");
  const [code,setCode] = useState("");
  const [phase,setPhase] = useState("loading");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const [volunteer,setVolunteer] = useState(null);
  const [statement,setStatement] = useState(null);
  const [profileDetails,setProfileDetails] = useState(null);
  const [managedVolunteers,setManagedVolunteers] = useState([]);
  const [managedVolunteersLoading,setManagedVolunteersLoading] = useState(false);
  const [tab,setTab] = useState("overview");
  const sectionContentRef = useRef(null);

  const loadPortal = useCallback(async () => {
    const response = await fetch("/api/volunteer-portal/session",{cache:"no-store"});
    if (!response.ok) { setPhase("login"); return; }
    const data = await response.json();
    setVolunteer(data.volunteer);
    if (data.volunteer?.volunteer_id === "VSIV042") {
      setManagedVolunteersLoading(true);
      try {
        const managedResponse = await fetch("/api/volunteer-portal/managed-volunteers",{cache:"no-store"});
        const managedData = managedResponse.ok ? await managedResponse.json() : { volunteers: [] };
        setManagedVolunteers(Array.isArray(managedData.volunteers) ? managedData.volunteers : []);
      } catch { setManagedVolunteers([]); }
      finally { setManagedVolunteersLoading(false); }
    } else { setManagedVolunteers([]); setManagedVolunteersLoading(false); }
    const detailResponse = await fetch("/api/volunteer-portal/profile-details",{cache:"no-store"});
    setProfileDetails(detailResponse.ok ? await detailResponse.json() : null);
    const statementResponse = await fetch("/api/volunteer-portal/statement",{cache:"no-store"});
    if (statementResponse.ok) {
      const statementData = await statementResponse.json();
      setStatement(statementData.statement);
    } else {
      const statementData = await statementResponse.json().catch(()=>({}));
      setMessage(statementData.error || "Your contribution statement could not be loaded.");
    }
    setPhase("portal");
  },[]);

  useEffect(() => { loadPortal().catch(()=>{setPhase("login");}); },[loadPortal]);

  useEffect(() => {
    if (phase !== "portal" || tab === "overview" || !sectionContentRef.current) return;
    sectionContentRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [tab, phase]);

  async function requestCode(event) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/volunteer-portal/request-code",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({volunteerId,email})});
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || data.message || "We could not start verification. Please try again."); return; }
      if (!data.challengeId) { setMessage("Too many attempts. Please wait before requesting another code."); return; }
      setChallengeId(data.challengeId);
      setPhase("verify");
      setMessage("If the details match an approved VSI volunteer record, a verification code has been sent to the registered email address.");
    } catch { setMessage("Connection problem. Please try again."); }
    finally { setBusy(false); }
  }

  async function resendCode() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/volunteer-portal/request-code",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({volunteerId,email})});
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || data.message || "We could not send another code. Please try again."); return; }
      if (!data.challengeId) { setMessage("Too many attempts. Please wait before requesting another code."); return; }
      setChallengeId(data.challengeId);
      setCode("");
      setMessage("A new verification request has been made. Use the newest code email if it arrives; codes expire after 10 minutes.");
    } catch {
      setMessage("Connection problem. Please try requesting another code.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/volunteer-portal/verify-code",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({challengeId,code})});
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "The code could not be verified."); return; }
      setCode(""); setMessage(""); setPhase("loading");
      await loadPortal();
    } catch { setMessage("Connection problem. Please try again."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    try { await fetch("/api/volunteer-portal/logout",{method:"POST"}); }
    finally { setVolunteer(null); setStatement(null); setProfileDetails(null); setManagedVolunteers([]); setChallengeId(""); setCode(""); setPhase("login"); setMessage("You have signed out."); setBusy(false); }
  }

  const assigned = useMemo(() => [
    ["Directorate",volunteer?.directorate],
    ["Programme",listValue(volunteer?.programme)],
    ["Project",listValue(volunteer?.project)],
    ["Activity",listValue(volunteer?.activity)],
  ].filter(([,v])=>v && v!=="—"),[volunteer]);

  const overviewServiceActivities = (profileDetails?.activities || []).filter(a => !String(a.activity_code || "").trim().toUpperCase().startsWith("FAHR") && a.verified);
  const overviewDevelopmentActivities = (profileDetails?.activities || []).filter(a => String(a.activity_code || "").trim().toUpperCase().startsWith("FAHR") && a.verified);
  const statedWeeklyHours = Number(profileDetails?.profile?.hours_per_week || 0);
  const verifiedWeeklyHours = Number(profileDetails?.hours?.week || 0);
  const profileNeedsHoursReminder = statedWeeklyHours > 0 && verifiedWeeklyHours < statedWeeklyHours;

  const profileSections = [
    ["Identity and contact", [["VSI ID","volunteer_id"],["Full name","full_name"],["Status","status"],["Email","email"],["Phone","phone"],["Date of birth","age"],["Nationality","nationality"],["Gender","gender"],["Faith","faith"]]],
    ["Location", [["Province","province"],["District","district"],["Constituency","constituency"],["Ward","ward"],["Location","location"]]],
    ["Education, skills and availability", [["Current occupation","current_occupation"],["Education","education"],["Volunteer area","category"],["Skills","skills"],["Availability","availability"],["Hours per week","hours_per_week"],["Motivation","motivation"],["Past volunteer positions","past_volunteer_positions"],["Volunteering elsewhere","volunteering_elsewhere"],["Other volunteering details","other_volunteering_details"]]],
    ["References and emergency contact", [["Reference name","reference_name"],["Reference organisation","reference_organization"],["Reference phone","reference_phone"],["Reference email","reference_email"],["Emergency contact","emergency_name"],["Emergency phone","emergency_phone"]]],
    ["Safeguarding and declarations", [["Criminal conviction declared","criminal_conviction"],["Criminal offence details","criminal_offence_details"],["Disability declared","disability"],["Disability certificate","disability_certificate"],["Disability certificate name","disability_certificate_name"],["Membership fee acknowledged","membership_fee_acknowledged"]]],
    ["Assignment and supervision", [["Directorate","directorate"],["Programme","programme"],["Project","project"],["Activity","activity"],["Supervisor name","line_manager_name"],["Supervisor title","line_manager_title"],["Supervisor phone","line_manager_phone"],["Supervisor email","line_manager_email"],["Application submitted","created_at"]]]
  ];
  const displayField = (key,value) => {
    if (["volunteering_elsewhere","criminal_conviction","disability","membership_fee_acknowledged"].includes(key)) {
      if (value === true || value === "true" || value === 1) return "Yes";
      if (value === false || value === "false" || value === 0) return "No";
    }
    if (key === "created_at") return dateLabel(value);
    if (["programme","project","activity"].includes(key)) { const formatted = listValue(value); return key === "activity" && formatted === "—" ? "No specific activity assigned" : formatted; }
    return value === null || value === undefined || value === "" ? "—" : String(value);
  };

  if (phase === "loading") return <main className={styles.page}><div className={styles.shell}><a className={styles.brand} href="/volunteer"><img className={styles.brandLogo} src="/images/vsi logo blue text.png" alt="Visionary Students Initiative" /><span>VOLUNTEER PORTAL</span></a><div className={styles.loading}>Loading your secure portal…</div></div></main>;

  if (phase === "login" || phase === "verify") return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <a className={styles.brand} href="/volunteer"><img className={styles.brandLogo} src="/images/vsi logo blue text.png" alt="Visionary Students Initiative" /><span>VOLUNTEER PORTAL</span></a>
        <section className={styles.authCard}>
          <div className={styles.eyebrow}>VISIONARY STUDENTS INITIATIVE</div>
          <h1>{phase === "verify" ? "Check your email" : "Welcome to the VSI Volunteer Portal"}</h1>
          <p className={styles.lede}>{phase === "verify" ? "Enter the six-digit verification code sent to your registered email. The code expires after 10 minutes." : "Sign in securely to view your volunteer profile and membership contribution statement."}</p>
          {phase === "login" ? (
            <form className={styles.form} onSubmit={requestCode}>
              <label>VSI Volunteer ID<input value={volunteerId} onChange={e=>setVolunteerId(e.target.value.toUpperCase())} autoComplete="username" placeholder="e.g. VSIV001" required maxLength={32}/></label>
              <label>Registered email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="The email used in your application" required maxLength={254}/></label>
              <button disabled={busy} type="submit">{busy ? "Requesting code…" : "Email me a verification code"} <span aria-hidden="true">→</span></button>
            </form>
          ) : (
            <form className={styles.form} onSubmit={verifyCode}>
              <label>Six-digit verification code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000" required/></label>
              <button disabled={busy || code.length!==6} type="submit">{busy ? "Verifying…" : "Verify and sign in"} <span aria-hidden="true">→</span></button>
              <button className={styles.secondaryButton} type="button" disabled={busy} onClick={resendCode}>{busy ? "Please wait…" : "Didn't receive a code? Send again"}</button>
              <button className={styles.secondaryButton} type="button" disabled={busy} onClick={()=>{setPhase("login");setCode("");setMessage("");}}>Back to sign in</button>
            </form>
          )}
          {message && <p className={styles.notice} role="status">{message}</p>}
          <p className={styles.privacy}>For your protection, access is limited to approved volunteers and codes are single-use. Never share your verification code.</p>
        </section>
        <a className={styles.backLink} href="/volunteer">← Back to VSI volunteering</a>
      </div>
    </main>
  );

  return (
    <main className={styles.page}>
      <div className={styles.dashboardShell}>
        <div className={styles.stickyHeader}>
          <header className={styles.topbar}>
            <a className={styles.brand} href="/volunteer"><img className={styles.brandLogo} src="/images/vsi logo blue text.png" alt="Visionary Students Initiative" /><span>VOLUNTEER PORTAL</span></a>
            <button className={styles.signOut} onClick={signOut} disabled={busy}>Sign out</button>
          </header>
          <nav className={styles.tabs} aria-label="Volunteer portal sections">
            <button className={tab==="overview"?styles.activeTab:""} onClick={()=>setTab("overview")}>Overview</button>
            <button className={tab==="profile"?styles.activeTab:""} onClick={()=>setTab("profile")}>Full profile</button>
            <button className={tab==="service"?styles.activeTab:""} onClick={()=>setTab("service")}>Service & development</button>
            <button className={tab==="finance"?styles.activeTab:""} onClick={()=>setTab("finance")}>Contribution statement</button>
            <button className={tab==="records"?styles.activeTab:""} onClick={()=>setTab("records")}>Finance records</button>
            <button className={tab==="duties"?styles.activeTab:""} onClick={()=>setTab("duties")}>My Duties</button>
            {volunteer?.volunteer_id === "VSIV042" && <button className={tab==="job-description"?styles.activeTab:""} onClick={()=>setTab("job-description")}>My Job Description</button>}
            <a className={styles.activeTab} href="/activities/submit">Submit activity</a>
          </nav>
        </div>
        <section className={styles.profileDashboard} aria-label="Volunteer profile dashboard">
          <div className={styles.profileHeroCard}>
            <div className={styles.profilePortrait}>{profileDetails?.profile?.profile_picture ? <img className={styles.profilePhoto} src="/api/volunteer-portal/profile-picture" alt={`${volunteer?.full_name || "Volunteer"} profile`} /> : <span aria-hidden="true">{String(volunteer?.full_name || "V").trim().split(/\s+/).slice(0,2).map(part=>part.charAt(0)).join("").toUpperCase()}</span>}</div>
            <div className={styles.profileIdentity}>
              <div className={styles.eyebrow}>VOLUNTEER PROFILE</div>
              <h1>{volunteer?.full_name || "Volunteer profile"}</h1>
              <div className={styles.profileRole}>{volunteer?.directorate || "Visionary Students Initiative"} · Volunteer</div>
              <p className={styles.profileMeta}><strong>{volunteer?.volunteer_id || "—"}</strong><span aria-hidden="true">·</span><span className={styles.statusPill}>{volunteer?.status || "Approved"}</span></p>
              <p className={styles.profileIntro}>Your official volunteer profile and membership contribution summary.</p>
            </div>
            <div className={styles.profileQuickStats}>
              <div className={styles.quickStatCyan}><strong>{Number(profileDetails?.hours?.total||0).toFixed(1)}</strong><span>Service hours</span></div>
              <div className={styles.quickStatViolet}><strong>{Number(profileDetails?.hours?.development||0).toFixed(1)}</strong><span>Development hours</span></div>
              <div className={styles.quickStatOrange}><strong>{money(statement?.paidTotal||0)}</strong><span>Contributions paid</span></div>
            </div>
          </div>
          <aside className={styles.profileProgressCard}>
            <div className={styles.progressCardTitle}>Your service snapshot</div>
            <p>Verified service activity and weekly commitment at a glance.</p>
            <div className={styles.serviceProgress}>
              {statedWeeklyHours > 0 ? <div className={styles.progressRing} style={{"--progress": `${Math.min(100,Math.round((verifiedWeeklyHours/statedWeeklyHours)*100))}%`}}><div><strong>{Math.min(100,Math.round((verifiedWeeklyHours/statedWeeklyHours)*100))}%</strong><span>of weekly goal</span></div></div> : <div className={styles.progressRing} style={{"--progress":"100%"}}><div><strong>{Number(profileDetails?.hours?.total||0).toFixed(1)}</strong><span>hours logged</span></div></div>}
              <div className={styles.progressDetails}>
                <strong>{Number(profileDetails?.hours?.verifiedActivities||0)} verified activities</strong>
                <span>{statedWeeklyHours > 0 ? verifiedWeeklyHours.toFixed(1) + " of " + statedWeeklyHours.toFixed(1) + " hours this week" : "Your verified service hours appear here as activities are approved."}</span>
              </div>
            </div>
            <div className={styles.snapshotDivider}></div>
            <div className={styles.snapshotFooter}><span className={styles.snapshotDot}></span> Profile status <strong>{volunteer?.status || "Approved"}</strong></div>
          </aside>
        </section>
        {message && <p className={styles.notice} role="status">{message}</p>}
        {tab==="overview" ? (
          <>
<section className={`${styles.metrics} ${styles.overviewMetrics}`} aria-label="Volunteer summary">
            <article className={styles.overviewServiceMetric}>
              <span>TOTAL VERIFIED SERVICE HOURS</span>
              <strong>{Number(profileDetails?.hours?.total||0).toFixed(2)}</strong>
              <small>{Number(profileDetails?.hours?.verifiedActivities||0)} verified service activities</small>
              {statedWeeklyHours > 0 && <small className={styles.weeklyHoursLine}>This week: {verifiedWeeklyHours.toFixed(2)} / {statedWeeklyHours.toFixed(2)} stated hours</small>}
              {profileNeedsHoursReminder && <p className={styles.performanceNote} role="note">Recommendation: You are below your stated weekly hours. Plan your remaining service time and submit activity records for supervisor verification.</p>}
            </article>
            <article className={styles.overviewDevelopmentMetric}>
              <span>PROFESSIONAL DEVELOPMENT HOURS</span>
              <strong>{Number(profileDetails?.hours?.development||0).toFixed(2)}</strong>
              <small>Verified hours from these activities</small>
              <ul className={styles.developmentActivityList}>
                {overviewDevelopmentActivities.length ? overviewDevelopmentActivities.map(a=><li key={a.id}><span>{a.activity_name||a.activity_code||"Development activity"}</span><strong>{Number(a.hours||0).toFixed(2)} h</strong></li>) : <li className={styles.noDevelopmentActivity}>No verified development activities recorded.</li>}
              </ul>
            </article>
            <article className={styles.membershipMetric}>
              <span>MEMBERSHIP FINANCE</span>
              {statement ? <div className={styles.membershipBreakdown}>
                <div className={styles.membershipBreakdownHeading}>Amount Paid · Month</div>
                {(statement.months||[]).filter(row=>Number(row.amountPaid||0)>0).length ? (statement.months||[]).filter(row=>Number(row.amountPaid||0)>0).map(row=><div className={styles.membershipLine} key={"paid-"+row.month}><span>{monthLabel(row.month)}</span><strong>{money(row.amountPaid)}</strong></div>) : <p className={styles.membershipEmpty}>No payments recorded.</p>}
                <div className={styles.membershipBreakdownHeading}>Amount Not Paid · Month</div>
                {(statement.months||[]).filter(row=>Number(row.balance||0)>0).length ? (statement.months||[]).filter(row=>Number(row.balance||0)>0).map(row=><div className={styles.membershipLine} key={"due-"+row.month}><span>{monthLabel(row.month)}</span><strong>{money(row.balance)}</strong></div>) : <p className={styles.membershipEmpty}>No unpaid months.</p>}
              </div> : <small>Contribution statement unavailable.</small>}
            </article>
          </section>
          {volunteer?.volunteer_id === "VSIV042" && (
            <section className={styles.panel + " " + styles.managedVolunteersPanel} aria-label="Volunteers managed by Lisa Mutema">
              <div className={styles.panelHeading}>
                <div><div className={styles.eyebrow}>VOLUNTEER COORDINATION</div><h2>Volunteers I Manage</h2><p className={styles.muted}>A read-only list of volunteers assigned to your coordination.</p></div>
                <span className={styles.managedCount}>{managedVolunteers.length}</span>
              </div>
              {managedVolunteersLoading ? <p className={styles.muted}>Loading assigned volunteers…</p> : managedVolunteers.length ? <ul className={styles.managedVolunteerList}>{managedVolunteers.map((person,index)=><li key={person.name + "-" + index}>{person.name}</li>)}</ul> : <p className={styles.muted}>No volunteers are currently assigned to you.</p>}
            </section>
          )}
          </>
        ) : tab==="duties" ? (
          <section ref={sectionContentRef} className={`${styles.panel} ${styles.sectionContent} ${styles.dutiesPanel}`}>
            <div className={styles.panelHeading}>
              <div>
                <div className={styles.eyebrow}>VOLUNTEER RESPONSIBILITIES · VSI</div>
                <h2>My Duties</h2>
                <p className={styles.muted}>Your shared responsibilities as a VSI volunteer, together with the assignment details currently recorded on your profile.</p>
              </div>
            </div>
            <div className={styles.dutiesAssignment}>
              <div><span>YOUR DIRECTORATE</span><strong>{volunteer?.directorate || "To be confirmed by VSI"}</strong></div>
              <div><span>PROGRAMME / PROJECT</span><strong>{[listValue(volunteer?.programme),listValue(volunteer?.project)].filter(v=>v!=="—").join(" · ") || "To be confirmed by VSI"}</strong></div>
              <div><span>ACTIVITY / ROLE</span><strong>{listValue(volunteer?.activity)==="—" ? "As assigned by your supervisor" : listValue(volunteer?.activity)}</strong></div>
            </div>
            <div className={styles.dutiesIntro}><strong>Our shared commitment</strong><p>As a VSI volunteer, you help advance the organisation’s mission through responsible service, teamwork and positive contribution to students and communities. The duties below apply to every volunteer, regardless of programme or area of service.</p></div>
            <div className={styles.dutiesGrid}>
              {[
                ["Serve with integrity and respect","Act honestly, respectfully and professionally when representing VSI. Treat students, colleagues, partners and community members with dignity, fairness and courtesy."],
                ["Carry out assigned tasks","Understand the purpose of each assignment, follow reasonable instructions from your supervisor and complete agreed tasks carefully and on time."],
                ["Be reliable and communicate","Attend agreed activities punctually, give reasonable notice when unavailable, respond to official communication and keep your supervisor informed of progress or challenges."],
                ["Protect children and vulnerable people","Follow VSI safeguarding guidance, maintain appropriate boundaries, respect confidentiality and report safeguarding concerns promptly through the approved VSI reporting channels."],
                ["Respect confidentiality and privacy","Handle personal, organisational and partner information responsibly. Do not disclose, copy, publish or use confidential information without proper authorisation."],
                ["Promote safety and wellbeing","Follow activity safety instructions, identify and report risks, use resources responsibly and avoid conduct that could expose others or VSI to harm."],
                ["Work collaboratively","Cooperate with fellow volunteers, staff, partners and community structures. Respect diversity, avoid discrimination and help create an inclusive environment."],
                ["Keep accurate records","Maintain honest records of attendance, tasks and service activities. Submit activity reports through the VSI portal and provide accurate information for verification."],
                ["Represent VSI responsibly","Use VSI’s name, logo, platforms and resources only for authorised purposes. Do not make commitments, speak on behalf of VSI or publish official statements without approval."],
                ["Learn and improve","Participate in relevant induction, training, briefings and feedback sessions. Apply what you learn and seek guidance whenever an assignment is unclear."]
              ].map(([heading,body],index)=>(
                <article className={styles.dutyCard} key={heading}>
                  <span className={styles.dutyNumber}>{String(index+1).padStart(2,"0")}</span>
                  <div><h3>{heading}</h3><p>{body}</p></div>
                </article>
              ))}
            </div>
            <div className={styles.dutiesBottom}>
              <h3>Important expectations</h3>
              <ul>
                <li>Follow the VSI Constitution, Human Resources Manual, policies, procedures and Volunteer Code of Conduct.</li>
                <li>Only undertake activities within the scope of your assignment, skills and authorisation.</li>
                <li>Raise questions, conflicts of interest, misconduct, safety issues or concerns with your designated supervisor or the appropriate VSI office.</li>
                <li>These shared duties do not replace the specific instructions or deliverables given for your programme, project or role.</li>
              </ul>
              <p>Your supervisor: <strong>{volunteer?.line_manager_name || "Contact VSI to confirm your supervisor"}</strong>{volunteer?.line_manager_title ? ` · ${volunteer.line_manager_title}` : ""}</p>
            </div>
          </section>
        ) : tab==="job-description" && volunteer?.volunteer_id === "VSIV042" ? (
          <section ref={sectionContentRef} className={`${styles.panel} ${styles.sectionContent} ${styles.dutiesPanel}`}>
            <div className={styles.panelHeading}>
              <div>
                <div className={styles.eyebrow}>ROLE PROFILE · VOLUNTEER COORDINATION</div>
                <h2>My Job Description</h2>
                <p className={styles.muted}>Volunteer Coordinator · Visionary Students Initiative</p>
              </div>
            </div>
            <div className={styles.dutiesAssignment}>
              <div><span>JOB TITLE</span><strong>Programmes Officer – Volunteer Coordinator</strong></div>
              <div><span>ROLE HOLDER</span><strong>{volunteer?.full_name || "Lisa Mutema"}</strong></div>
              <div><span>FUNCTION</span><strong>Volunteer coordination and engagement</strong></div>
              <div><span>REPORTS TO</span><strong>Programmes Manager / designated VSI management</strong></div>
            </div>
            <div className={styles.dutiesIntro}>
              <strong>Role purpose</strong>
              <p>To coordinate the recruitment, onboarding, engagement, support and day-to-day administration of VSI volunteers, helping ensure that volunteers are appropriately assigned, informed, supported and able to contribute effectively to VSI programmes and activities.</p>
            </div>
            <div className={styles.dutiesGrid}>
              {[
                ["Volunteer recruitment and onboarding","Support volunteer outreach and recruitment; guide prospective volunteers through the application process; coordinate induction and orientation; and help new volunteers understand VSI’s mission, policies, expectations and code of conduct."],
                ["Volunteer records and profiles","Maintain accurate and up-to-date volunteer coordination records, including contact details, locations, skills, availability, assignments and engagement status. Identify missing or inconsistent information and refer corrections to authorised administration staff."],
                ["Volunteer placement and assignment","Work with the Programmes Manager, project leads and supervisors to understand volunteer needs, identify suitable volunteers based on skills and availability, and coordinate assignment and placement communication."],
                ["Volunteer communication and engagement","Serve as a routine coordination contact for volunteers; share approved announcements, schedules, opportunities and instructions; maintain constructive communication; and encourage participation, belonging and continued engagement."],
                ["Attendance and activity follow-up","Coordinate attendance tracking and follow up on assigned activities, outstanding reports and volunteer participation. Remind volunteers to submit accurate activity records through the portal and liaise with supervisors on verification."],
                ["Volunteer support and welfare","Listen to volunteer questions and concerns, provide guidance within the scope of the role, help address routine coordination challenges and refer matters requiring management decisions to the appropriate supervisor."],
                ["Performance, learning and development","Monitor participation and agreed commitments, identify training and support needs, coordinate relevant learning opportunities and induction refreshers, and encourage volunteers to apply feedback and improve their contribution."],
                ["Reporting and coordination","Prepare periodic volunteer coordination updates for management, including recruitment and onboarding progress, active participation, assignments, attendance, engagement issues, training needs and recommendations."],
                ["Policy compliance and safeguarding awareness","Promote compliance with VSI policies, procedures, confidentiality requirements and the Volunteer Code of Conduct. Receive and promptly escalate safeguarding, misconduct, safety or serious welfare concerns through the designated channels; do not investigate such matters independently."],
                ["Internal and partner liaison","Coordinate with VSI directorates, programme teams, project supervisors and approved partners on volunteer requirements, schedules, briefings and deployment arrangements, ensuring that instructions are clear and consistent."]
              ].map(([heading,body],index)=>(
                <article className={styles.dutyCard} key={heading}>
                  <span className={styles.dutyNumber}>{String(index+1).padStart(2,"0")}</span>
                  <div><h3>{heading}</h3><p>{body}</p></div>
                </article>
              ))}
            </div>
            <div className={styles.dutiesBottom}>
              <h3>Authority and accountability</h3>
              <ul>
                <li>Work under the direction of the Programmes Manager and within responsibilities delegated by VSI management.</li>
                <li>Coordinate volunteer engagement and maintain authorised operational records, but do not independently approve applications, change official volunteer status, alter verified service hours or edit financial records.</li>
                <li>Respect role-based access controls and keep personal and organisational information confidential. Access only information necessary for assigned duties.</li>
                <li>Do not promise placements, benefits, reimbursements or other commitments on behalf of VSI without approval.</li>
                <li>Immediately refer safeguarding disclosures, allegations, serious misconduct, safety incidents and sensitive complaints to the designated VSI reporting contact. Do not conduct investigations or circulate details.</li>
                <li>Maintain professional boundaries, impartiality and accurate records, and provide timely updates to the reporting supervisor.</li>
              </ul>
              <p><strong>Performance expectation:</strong> Volunteers should receive timely communication, clear assignment information and appropriate follow-up, while VSI management receives reliable coordination records and reports to support effective volunteer management.</p>
            </div>
          </section>
        ) : tab==="finance" ? (
          <section ref={sectionContentRef} className={`${styles.panel} ${styles.sectionContent}`}>
            <div className={styles.statementHeading}><div><div className={styles.eyebrow}>CONTRIBUTION STATEMENT · READ ONLY</div><h2>Membership contributions</h2><p>Expected contributions start in the month your application was submitted and run through the current calendar month.</p></div><button className={styles.refresh} onClick={()=>{setPhase("loading");loadPortal().then(()=>setTab("finance")).catch(()=>setPhase("portal"));}}>Refresh statement</button></div>
            {statement ? <><div className={styles.statementTotals}><div><span>Contribution period</span><strong>{monthLabel(statement.firstContributionMonth)} – {monthLabel(statement.throughMonth)}</strong></div><div><span>Expected</span><strong>{money(statement.expectedTotal)}</strong></div><div><span>Payments recorded</span><strong>{money(statement.paidTotal)}</strong></div><div><span>Balance outstanding</span><strong>{money(statement.outstanding)}</strong></div></div>
<div className={styles.desktopTable}><div className={styles.tableWrap}><table><thead><tr><th>Contribution month</th><th>Expected</th><th>Paid</th><th>Balance</th><th>Status</th><th>Payment reference</th></tr></thead><tbody>{statement.months.map(row=><tr key={row.month}><td>{monthLabel(row.month)}</td><td>{money(row.amountDue)}</td><td>{money(row.amountPaid)}</td><td>{money(row.balance)}</td><td><span className={row.status==="Paid"?styles.paid:row.status==="Part-paid"?styles.partial:styles.unpaid}>{row.status}</span></td><td>{row.reference || "—"}</td></tr>)}</tbody></table></div></div><div className={styles.mobileTableCards} aria-label="Contribution statement by month">{statement.months.length ? statement.months.map(row=><article className={styles.dataCard} key={row.month}><div className={styles.dataCardTop}><h4>{monthLabel(row.month)}</h4><span className={row.status==="Paid"?styles.paid:row.status==="Part-paid"?styles.partial:styles.unpaid}>{row.status}</span></div><dl className={styles.dataCardDetails}>{[["Expected",money(row.amountDue)],["Paid",money(row.amountPaid)],["Balance",money(row.balance)],["Payment reference",row.reference||"—"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>) : <div className={styles.activityEmpty}>No contribution months recorded.</div>}</div>
              {statement.credit>0 && <p className={styles.notice}>Your recorded payments exceed expected contributions by {money(statement.credit)}. Please contact VSI administration to reconcile this credit.</p>}<p className={styles.disclaimer}>{statement.adjustmentNote} This is a read-only statement, not a payment receipt. If a payment is missing or a figure appears incorrect, contact VSI administration for reconciliation.</p>
            </> : <p className={styles.muted}>The contribution statement could not be loaded. Please refresh the page or try again later.</p>}
          </section>
        ) : tab==="profile" ? (
          <section ref={sectionContentRef} className={`${styles.panel} ${styles.sectionContent}`}>
            <div className={styles.panelHeading}><div><div className={styles.eyebrow}>VOLUNTEER PROFILE · READ ONLY</div><h2>Full profile</h2><p className={styles.muted}>Your official profile information as held by VSI administration. This view is read-only.</p></div></div>
            {profileSections.map(([heading,fields])=><div className={styles.readOnlySection} key={heading}><h3>{heading}</h3><dl className={styles.details}>{fields.map(([label,key])=><div key={key}><dt>{label}</dt><dd>{displayField(key,profileDetails?.profile?.[key])}</dd></div>)}</dl></div>)}
            <p className={styles.readOnlyNote}>Only authorised VSI administration staff can edit profile details, assignments or approval status. Contact administration to request a correction.</p>
          </section>
        ) : tab==="service" ? (
          <section ref={sectionContentRef} className={`${styles.panel} ${styles.sectionContent}`}>
            <div className={styles.panelHeading}><div><div className={styles.eyebrow}>SERVICE & DEVELOPMENT</div><h2>Your activity history</h2><p className={styles.muted}>This is a read-only record. Verified hours are identified separately.</p></div></div>
            <section className={styles.metrics}><article><span>VERIFIED SERVICE HOURS</span><strong>{Number(profileDetails?.hours?.total||0).toFixed(2)}</strong><small>Recorded service</small></article><article><span>THIS WEEK</span><strong>{Number(profileDetails?.hours?.week||0).toFixed(2)}</strong><small>Verified hours</small></article><article><span>VERIFIED ACTIVITIES</span><strong>{profileDetails?.hours?.verifiedActivities||0}</strong><small>Service entries</small></article><article><span>DEVELOPMENT HOURS</span><strong>{Number(profileDetails?.hours?.development||0).toFixed(2)}</strong><small>Verified professional development</small></article></section>
            <div className={`${styles.readOnlySection} ${styles.serviceHistorySection}`}><h3>Volunteer service history</h3>
              <div className={styles.serviceHistoryTable}><div className={styles.tableWrap}><table><thead><tr><th>Date</th><th>Activity</th><th>Project</th><th>Location</th><th>Time</th><th>Hours</th><th>Status</th><th>Supervisor</th><th>Facilitator</th><th>SDGs / AU Agenda</th><th>Description</th></tr></thead><tbody>{(profileDetails?.activities||[]).filter(a=>!String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).length ? (profileDetails?.activities||[]).filter(a=>!String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).map(a=><tr key={a.id}><td>{dateLabel(a.activity_date)}</td><td>{a.activity_name||a.activity_code||"—"}</td><td>{a.project||"—"}</td><td>{a.location||"—"}</td><td>{String(a.start_time||"").slice(0,5)}–{String(a.end_time||"").slice(0,5)}</td><td>{Number(a.hours||0).toFixed(2)}</td><td><span className={a.verified?styles.paid:styles.unpaid}>{a.verified?"Verified":"Unverified"}</span></td><td>{a.supervisor_name||"—"}</td><td>{a.facilitator||"—"}</td><td>{[a.sdgs,a.au_agenda].filter(Boolean).join(" / ")||"—"}</td><td>{a.description||"—"}</td></tr>) : <tr><td colSpan="11">No service activity recorded.</td></tr>}</tbody></table></div></div>
              <div className={styles.mobileActivityCards} aria-label="Volunteer service history activities">{(profileDetails?.activities||[]).filter(a=>!String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).length ? (profileDetails?.activities||[]).filter(a=>!String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).map(a=><article className={styles.activityCard} key={a.id}><div className={styles.activityCardTop}><span className={styles.activityDate}>{dateLabel(a.activity_date)}</span><span className={a.verified?styles.paid:styles.unpaid}>{a.verified?"Verified":"Unverified"}</span></div><h4>{a.activity_name||a.activity_code||"Volunteer activity"}</h4><div className={styles.activityHours}><strong>{Number(a.hours||0).toFixed(2)} hours</strong><span>{String(a.start_time||"").slice(0,5)}–{String(a.end_time||"").slice(0,5)}</span></div><dl className={styles.activityDetails}>{[["Project",a.project],["Location",a.location],["Supervisor",a.supervisor_name],["Facilitator",a.facilitator],["SDGs / AU Agenda",[a.sdgs,a.au_agenda].filter(Boolean).join(" / ")],["Description",a.description]].filter(([,value])=>value && String(value).trim()).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>) : <div className={styles.activityEmpty}>No service activity recorded.</div>}</div>
            </div>
<div className={styles.readOnlySection}><h3>Professional development history</h3><div className={styles.desktopTable}><div className={styles.tableWrap}><table><thead><tr><th>Date</th><th>Activity</th><th>Description</th><th>Hours</th><th>Status</th></tr></thead><tbody>{(profileDetails?.activities||[]).filter(a=>String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).length ? (profileDetails?.activities||[]).filter(a=>String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).map(a=><tr key={a.id}><td>{dateLabel(a.activity_date)}</td><td>{a.activity_name||a.activity_code||"—"}</td><td>{a.description||"—"}</td><td>{Number(a.hours||0).toFixed(2)}</td><td>{a.verified?"Verified":"Unverified"}</td></tr>) : <tr><td colSpan="5">No professional development recorded.</td></tr>}</tbody></table></div></div><div className={styles.mobileTableCards} aria-label="Professional development activities">{(profileDetails?.activities||[]).filter(a=>String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).length ? (profileDetails?.activities||[]).filter(a=>String(a.activity_code||"").trim().toUpperCase().startsWith("FAHR")).map(a=><article className={styles.dataCard} key={a.id}><div className={styles.dataCardTop}><h4>{a.activity_name||a.activity_code||"Professional development"}</h4><span className={a.verified?styles.paid:styles.unpaid}>{a.verified?"Verified":"Unverified"}</span></div><dl className={styles.dataCardDetails}>{[["Date",dateLabel(a.activity_date)],["Description",a.description||"—"],["Hours",Number(a.hours||0).toFixed(2)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>) : <div className={styles.activityEmpty}>No professional development recorded.</div>}</div></div>
          </section>
        ) : (
          <section ref={sectionContentRef} className={`${styles.panel} ${styles.sectionContent}`}>
            <div className={styles.panelHeading}><div><div className={styles.eyebrow}>FINANCIAL RECORDS · READ ONLY</div><h2>Membership, donations and other payments</h2><p className={styles.muted}>Records currently linked to your volunteer account. Contact VSI administration if a payment or donation is missing.</p></div></div>
            <section className={styles.metrics}><article><span>MEMBERSHIP PAID</span><strong>{money((profileDetails?.finance?.payments||[]).reduce((sum,p)=>sum+Number(p.amount_paid||0),0))}</strong><small>Recorded contributions</small></article><article><span>DONATIONS</span><strong>{money((profileDetails?.finance?.donations||[]).reduce((sum,d)=>sum+Number(d.amount||0),0))}</strong><small>Recorded donations</small></article><article><span>OTHER PAYMENTS</span><strong>{money((profileDetails?.finance?.otherPayments||[]).reduce((sum,p)=>sum+Number(p.amount||0),0))}</strong><small>Recorded other payments</small></article></section>
<div className={styles.readOnlySection}><h3>Membership payments</h3><div className={styles.desktopTable}><div className={styles.tableWrap}><table><thead><tr><th>Month</th><th>Due</th><th>Paid</th><th>Status</th><th>Payment date</th><th>Method</th><th>Reference</th><th>Notes</th></tr></thead><tbody>{profileDetails?.finance?.payments?.length ? profileDetails.finance.payments.map(p=><tr key={p.id}><td>{monthLabel(String(p.payment_month||"").slice(0,7))}</td><td>{money(p.amount_due)}</td><td>{money(p.amount_paid)}</td><td>{p.status||"—"}</td><td>{dateLabel(p.payment_date)}</td><td>{p.payment_method||"—"}</td><td>{p.reference||"—"}</td><td>{p.notes||"—"}</td></tr>) : <tr><td colSpan="8">No membership payment records.</td></tr>}</tbody></table></div></div><div className={styles.mobileTableCards} aria-label="Membership payment records">{profileDetails?.finance?.payments?.length ? profileDetails.finance.payments.map(p=><article className={styles.dataCard} key={p.id}><div className={styles.dataCardTop}><h4>{monthLabel(String(p.payment_month||"").slice(0,7))}</h4><span className={p.status==="Paid"?styles.paid:p.status==="Part-paid"?styles.partial:styles.unpaid}>{p.status||"Status unavailable"}</span></div><dl className={styles.dataCardDetails}>{[["Due",money(p.amount_due)],["Paid",money(p.amount_paid)],["Payment date",dateLabel(p.payment_date)],["Method",p.payment_method||"—"],["Reference",p.reference||"—"],["Notes",p.notes||"—"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>) : <div className={styles.activityEmpty}>No membership payment records.</div>}</div></div>
<div className={styles.readOnlySection}><h3>Donations</h3><div className={styles.desktopTable}><div className={styles.tableWrap}><table><thead><tr><th>Cause</th><th>Amount</th><th>Date</th><th>Method</th><th>Reference</th><th>Notes</th></tr></thead><tbody>{profileDetails?.finance?.donations?.length ? profileDetails.finance.donations.map(d=><tr key={d.id}><td>{d.cause||"—"}</td><td>{money(d.amount)}</td><td>{dateLabel(d.donation_date)}</td><td>{d.payment_method||"—"}</td><td>{d.reference||"—"}</td><td>{d.notes||"—"}</td></tr>) : <tr><td colSpan="6">No donations recorded.</td></tr>}</tbody></table></div></div><div className={styles.mobileTableCards} aria-label="Donation records">{profileDetails?.finance?.donations?.length ? profileDetails.finance.donations.map(d=><article className={styles.dataCard} key={d.id}><div className={styles.dataCardTop}><h4>{d.cause||"Donation"}</h4><strong>{money(d.amount)}</strong></div><dl className={styles.dataCardDetails}>{[["Date",dateLabel(d.donation_date)],["Method",d.payment_method||"—"],["Reference",d.reference||"—"],["Notes",d.notes||"—"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>) : <div className={styles.activityEmpty}>No donations recorded.</div>}</div></div>
<div className={styles.readOnlySection}><h3>Other payments</h3><div className={styles.desktopTable}><div className={styles.tableWrap}><table><thead><tr><th>Description</th><th>Amount</th><th>Date</th><th>Method</th><th>Reference</th><th>Notes</th></tr></thead><tbody>{profileDetails?.finance?.otherPayments?.length ? profileDetails.finance.otherPayments.map(p=><tr key={p.id}><td>{p.description||"—"}</td><td>{money(p.amount)}</td><td>{dateLabel(p.payment_date)}</td><td>{p.payment_method||"—"}</td><td>{p.reference||"—"}</td><td>{p.notes||"—"}</td></tr>) : <tr><td colSpan="6">No other payment records.</td></tr>}</tbody></table></div></div><div className={styles.mobileTableCards} aria-label="Other payment records">{profileDetails?.finance?.otherPayments?.length ? profileDetails.finance.otherPayments.map(p=><article className={styles.dataCard} key={p.id}><div className={styles.dataCardTop}><h4>{p.description||"Other payment"}</h4><strong>{money(p.amount)}</strong></div><dl className={styles.dataCardDetails}>{[["Date",dateLabel(p.payment_date)],["Method",p.payment_method||"—"],["Reference",p.reference||"—"],["Notes",p.notes||"—"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>) : <div className={styles.activityEmpty}>No other payment records.</div>}</div></div>
            <p className={styles.readOnlyNote}>Finance records cannot be edited or deleted from the volunteer portal. Corrections and reconciliations remain under VSI administration control.</p>
          </section>
        )}
        <footer className={styles.footer}>© 2026 Visionary Students Initiative <a href="/privacy-policy">Privacy Policy</a><a href="/volunteer">Volunteer information</a></footer>
      </div>
    </main>
  );
}
