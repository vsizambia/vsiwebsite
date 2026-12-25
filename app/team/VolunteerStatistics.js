"use client";

import { useEffect, useState } from "react";

const number = value => Number(value || 0).toLocaleString("en-ZM", { maximumFractionDigits: 2 });

export default function VolunteerStatistics() {
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/team/volunteer-statistics", { cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("Unable to load statistics");
        return response.json();
      })
      .then(data => { if (active) setStats(data); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  const gender = stats?.gender || {};
  const genderItems = [
    ["Male", gender.male],
    ["Female", gender.female],
    ["Other", gender.other],
    ["Not recorded", gender.notRecorded]
  ].filter(([, value]) => Number(value) > 0);

  return (
    <section className="vsi-team-statistics" aria-label="VSI volunteer statistics">
      <div className="vsi-team-statistics-heading">
        <span>VSI VOLUNTEER STATISTICS</span>
        <small>Live organisational figures</small>
      </div>
      <div className="vsi-team-statistic vsi-team-total-statistic">
        <span>Total volunteers</span>
        <strong>{stats ? number(stats.totalVolunteers) : failed ? "—" : "…"}</strong>
      </div>
      <div className="vsi-team-statistic vsi-team-hours-statistic">
        <span>Verified service hours</span>
        <strong>{stats ? number(stats.verifiedServiceHours) : failed ? "—" : "…"}</strong>
      </div>
      <div className="vsi-team-statistic vsi-team-gender-statistic">
        <span>Volunteers by gender</span>
        <div className="vsi-team-gender-values">
          {stats ? genderItems.length ? genderItems.map(([label, value]) => (
            <span key={label}><b>{number(value)}</b> {label}</span>
          )) : <small>No gender figures recorded</small> : <strong>{failed ? "—" : "…"}</strong>}
        </div>
      </div>
      {failed && <small className="vsi-team-statistics-note">Figures could not be loaded just now.</small>}
    </section>
  );
}
