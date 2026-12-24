"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import ImpactProgrammeCards from "./ImpactProgrammeCards";

export default function ImpactExperience({ initialProgrammes }) {
  const [applicationOpen, setApplicationOpen] = useState(false);

  useEffect(() => {
    if (!applicationOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setApplicationOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [applicationOpen]);

  return (
    <main className="impact-public-page">
      <SiteHeader />
      <section className="impact-public-hero">
        <Image
          src="/images/cleaning programme1.jpg"
          alt="VSI volunteers taking part in a community cleaning programme"
          fill
          priority
          sizes="100vw"
        />
        <div className="impact-public-hero-shade" />
        <div className="section-shell impact-public-hero-content">
          <p className="kicker light">PROGRAMME PERFORMANCE</p>
          <h1>Where the work is happening.</h1>
          <p>Explore VSI's programme activity, community reach, geographic coverage and engagement with partners. The figures below are drawn from activities recorded through VSI's programme monitoring system.</p>
          <button className="button button-yellow" type="button" onClick={() => setApplicationOpen(true)}>Start application <span aria-hidden="true">↗</span></button>
        </div>
      </section>

      <section className="impact-public-intro section-shell">
        <div>
          <p className="kicker">OUR WORK IN ACTION</p>
          <h2>Turning commitment into measurable community action.</h2>
        </div>
        <p>VSI works with students, young people, communities and institutional partners across a range of programme areas. This dashboard presents recorded activities and reported outputs, helping visitors understand where work is taking place and who is being reached.</p>
      </section>

      <section className="impact-public-story section-shell">
        <div className="impact-public-story-image">
          <Image src="/images/vsi volunteers charity work.jpg" alt="VSI volunteers supporting community service and humanitarian work" fill sizes="(max-width:900px) 100vw,55vw" />
        </div>
        <div className="impact-public-story-copy">
          <p className="kicker">COMMUNITY-LED CONTRIBUTION</p>
          <h2>People, partnerships and practical results.</h2>
          <p>From community service and environmental action to education, health, civic participation and youth development, VSI's programmes connect volunteer effort with practical priorities.</p>
          <button className="button button-primary" type="button" onClick={() => setApplicationOpen(true)}>Start your application <span aria-hidden="true">↗</span></button>
        </div>
      </section>

      <section className="impact-public-dashboard">
        <div className="section-shell">
          <div className="impact-public-dashboard-heading">
            <p className="kicker">LIVE PROGRAMME RECORDS</p>
            <h2>Programme performance</h2>
            <p>Select a programme to explore its recorded activities, reach, locations, partners and development alignment.</p>
          </div>
          <ImpactProgrammeCards initialProgrammes={initialProgrammes} />
        </div>
      </section>

      <section className="impact-public-join">
        <div className="section-shell">
          <p className="kicker light">TAKE PART IN THE WORK</p>
          <h2>Contribute your time, skills and ideas.</h2>
          <p>Interested in supporting VSI programmes? Start an application and tell us about your interests, experience and availability.</p>
          <button className="button button-yellow" type="button" onClick={() => setApplicationOpen(true)}>Start application <span aria-hidden="true">↗</span></button>
        </div>
      </section>
      <SiteFooter />

      {applicationOpen && (
        <div className="impact-application-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setApplicationOpen(false); }}>
          <section className="impact-application-dialog" role="dialog" aria-modal="true" aria-label="VSI volunteer application">
            <div className="impact-application-toolbar">
              <strong>VSI VOLUNTEER APPLICATION</strong>
              <button type="button" onClick={() => setApplicationOpen(false)} aria-label="Close application">×</button>
            </div>
            <iframe src="/volunteer/apply?embed=1" title="VSI volunteer application form" />
          </section>
        </div>
      )}
    </main>
  );
}
