"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";
import base from "../volunteers/admin.module.css";
import plan from "../work-plan-2027/work-plan.module.css";
import styles from "./collaborative-plan.module.css";

const quarters = [
  {
    id: "Q1", period: "JANUARY – MARCH", theme: "Planning and youth awareness",
    activities: [
      ["DEC", "School-Based Drug and Substance Abuse Prevention", "Secondary school learners"],
      ["FIC", "Youth Financial Integrity and Money Mule Prevention Campaign", "Students and young people"],
      ["WHO Zambia", "Youth Mental Health, Psychosocial Support and Suicide Prevention Awareness", "Students and young people"],
    ],
  },
  {
    id: "Q2", period: "APRIL – JUNE", theme: "Community and institutional engagement",
    activities: [
      ["DEC", "Community Drug Abuse Awareness Campaign", "Parents and community members"],
      ["FIC", "NGO and Youth Organisation Financial Accountability Training", "NGOs and youth organisations"],
      ["WHO Zambia", "Community Health Education Outreach", "Communities and schools"],
      ["DEC + FIC + WHO", "Healthy, Safe and Financially Responsible Youth", "Young people"],
    ],
  },
  {
    id: "Q3", period: "JULY – SEPTEMBER", theme: "Expanded community implementation",
    activities: [
      ["DEC", "Drug-Free Youth Sports and Talent Campaign", "Young people"],
      ["FIC", "Community Financial Crime Prevention Clinics", "Small businesses and community groups"],
      ["WHO Zambia", "Healthy Living and NCD Prevention Campaign", "Youths and adults"],
      ["FIC", "Financial Integrity Youth Debate and Essay Competition", "Secondary and tertiary students"],
    ],
  },
  {
    id: "Q4", period: "OCTOBER – DECEMBER", theme: "Consolidation and evaluation",
    activities: [
      ["DEC", "Family Awareness and Referral Programme", "Parents and guardians"],
      ["WHO Zambia", "Youth Health Research and Community Feedback", "Young people and communities"],
      ["DEC + FIC + WHO", "Community Prevention, Responsible Citizenship and Youth Leadership Conference", "Youth leaders and communities"],
    ],
  },
];

const targets = [
  ["DEC collaborative activities", "4"],
  ["FIC collaborative activities", "4"],
  ["WHO Zambia collaborative activities", "4"],
  ["Joint three-agency activities", "2"],
  ["Total collaborative activities", "14"],
  ["Schools, colleges and community groups engaged", "12"],
  ["People reached", "1,200"],
  ["VSI volunteers trained", "30"],
  ["Activities with documented reports and evidence", "100%"],
];

const partnerTone = (partner) => partner.startsWith("DEC +") ? "joint" : partner === "DEC" ? "dec" : partner === "FIC" ? "fic" : "who";

export default function CollaborativePlan2027() {
  return <>
    <SiteHeader ctaLabel="Admin Dashboard" ctaHref="/admin" />
    <main className={base.page}>
      <div className={base.shell}>
        <div className={base.topline}>
          <span>VSI IMS <b>/</b> 2027 Collaborative Activities – Quarterly Implementation Plan</span>
          <div><span className={base.connected}><i /> 2027 planning workspace</span><Link href="/admin/work-plan-2027">Annual Work Plan</Link></div>
        </div>
        <section className={base.hero}>
          <div><h1>2027 Collaborative Activities</h1><p>Quarterly implementation plan with DEC, FIC and WHO Zambia</p></div>
          <div className={base.heroOrb}>27</div>
        </section>
        <div className={plan.workspace}>
          <div className={plan.stats}>
            <div className={plan.stat}><small>ANNUAL ACTIVITIES</small><strong>14</strong><span>Across four quarters</span></div>
            <div className={plan.stat}><small>INSTITUTIONAL PARTNERS</small><strong>3</strong><span>DEC · FIC · WHO Zambia</span></div>
            <div className={plan.stat}><small>JOINT ACTIVITIES</small><strong>2</strong><span>Three-agency initiatives</span></div>
            <div className={plan.stat}><small>PEOPLE REACHED</small><strong>1,200</strong><span>Proposed annual target</span></div>
          </div>

          <section className={plan.panel}>
            <div className={plan.panelHead}>
              <div><h2>Quarterly implementation schedule</h2><p>Proposed activities and intended participant groups for January–December 2027.</p></div>
              <span className={plan.status}>14 proposed activities</span>
            </div>
            <div className={plan.panelBody}>
              <div className={plan.note}>Q1 also includes partnership meetings, confirmation of technical focal persons, approval of education materials and selection of implementation locations. These preparatory tasks are not counted as additional activities.</div>
              <div className={styles.quarterGrid}>
                {quarters.map((quarter) => <section className={plan.group} key={quarter.id}>
                  <div className={plan.groupHead}>
                    <strong>{quarter.id} · {quarter.period}</strong>
                    <span>{quarter.theme} · {quarter.activities.length} activities</span>
                  </div>
                  <div className={styles.quarterActivities}>
                    {quarter.activities.map(([partner, activity, audience], index) => <article className={styles.activityCard} key={quarter.id + "-" + index}>
                      <div className={styles.activityMeta}><span className={styles[partnerTone(partner)]}>{partner}</span><small>Activity {index + 1}</small></div>
                      <h3>{activity}</h3>
                      <p><strong>Target group:</strong> {audience}</p>
                    </article>)}
                  </div>
                </section>)}
              </div>
            </div>
          </section>

          <section className={plan.panel}>
            <div className={plan.panelHead}><div><h2>2027 performance targets</h2><p>Consolidated institutional and programme-level targets.</p></div></div>
            <div className={plan.panelBody}>
              <div className={plan.tableWrap}>
                <table className={plan.table}>
                  <thead><tr><th>Performance indicator</th><th>Annual target</th></tr></thead>
                  <tbody>{targets.map(([label, value]) => <tr key={label}><td>{label}</td><td><strong>{value}</strong></td></tr>)}</tbody>
                </table>
              </div>
              <p className={styles.targetNote}>People reached should be reported using a consistent counting method that distinguishes unique individuals from repeat participation. All targets are proposed and remain subject to agreement with the respective institutions.</p>
            </div>
          </section>
          <div className={styles.planFooter}>
            <Link href="/admin/activity-catalogue-2027">2027 VSI Activity Catalogue</Link>
            <Link href="/admin/work-plan-2027">2027 Annual Work Plan &amp; Calendar</Link>
          </div>
        </div>
      </div>
    </main>
    <SiteFooter />
  </>;
}
