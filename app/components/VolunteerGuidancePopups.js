"use client";

import { useEffect, useState } from "react";

const guidance = {
  eligibility: {
    title: "Eligibility and Selection Criteria",
    intro: "VSI volunteer opportunities are open to applicants who are at least 18 years old and currently reside in Zambia. Applicants must meet the requirements below before applying.",
    sections: [
      ["Minimum age and residence", "Applicants must be at least 18 years old on the date they apply and must currently reside in the Republic of Zambia. This requirement applies regardless of nationality. Applications from people who are under 18 or who currently reside outside Zambia are not eligible."],
      ["What VSI looks for", "Applicants should demonstrate integrity, respect for others, willingness to learn, reliability, teamwork and an interest in VSI’s mission and programmes. Relevant skills, experience and availability may be considered depending on the role."],
      ["Selection process", "Applications are reviewed against the needs of the programme or assignment. VSI may contact applicants for clarification, an interview or further assessment. Selection is subject to role suitability, available opportunities and any applicable safeguarding checks."],
      ["Placement and participation", "Successful applicants will receive information about their role, reporting arrangements and expectations. Being registered or applying does not guarantee selection for every activity."],
      ["Safeguarding", "All volunteers must complete the applicable induction and comply with VSI safeguarding requirements. Additional screening, training or role-specific safeguards may apply depending on the assignment and the people they will work with."]
    ]
  },
  conduct: {
    title: "Volunteer Code of Conduct",
    intro: "VSI volunteers are expected to uphold the organisation’s values and protect the dignity, safety and trust of the people and communities they serve.",
    sections: [
      ["Integrity and accountability", "Act honestly, responsibly and transparently. Use VSI time, property, information and resources only for authorised purposes, and accurately report activities and hours."],
      ["Respect and inclusion", "Treat everyone with dignity and fairness, without harassment, bullying, discrimination, intimidation or exploitation. Respect different backgrounds, opinions and beliefs."],
      ["Safeguarding and safety", "Maintain appropriate boundaries, prioritise the safety and wellbeing of children and adults at risk, follow safeguarding instructions, and promptly report concerns through the designated VSI channels."],
      ["Confidentiality and information", "Protect personal and confidential information. Do not share photographs, stories, contact details or other information about participants without appropriate authorisation and consent."],
      ["Professional behaviour", "Follow reasonable instructions, arrive on time, communicate absences, work cooperatively and comply with applicable laws, VSI policies and activity-specific safety requirements."],
      ["Representation of VSI", "Do not make unauthorised commitments or speak on behalf of VSI. Avoid using your volunteer role for personal gain, political campaigning, religious pressure or any activity unrelated to the authorised assignment."]
    ]
  }
};

export default function VolunteerGuidancePopups() {
  const [active, setActive] = useState(null);
  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => { if (event.key === "Escape") setActive(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [active]);

  return (
    <div className="vsi-volunteer-guidance">
      <button type="button" onClick={() => setActive("eligibility")}>ELIGIBILITY AND SELECTION CRITERIA</button>
      <button type="button" onClick={() => setActive("conduct")}>VOLUNTEER CODE OF CONDUCT</button>
      {active && (
        <div className="vsi-volunteer-guidance-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActive(null);
        }}>
          <section className="vsi-volunteer-guidance-modal" role="dialog" aria-modal="true" aria-labelledby="vsi-volunteer-guidance-title">
            <button className="vsi-volunteer-guidance-close" type="button" onClick={() => setActive(null)} aria-label="Close popup">×</button>
            <p className="vsi-volunteer-guidance-eyebrow">VISIONARY STUDENTS INITIATIVE</p>
            <h2 id="vsi-volunteer-guidance-title">{guidance[active].title}</h2>
            <p className="vsi-volunteer-guidance-intro">{guidance[active].intro}</p>
            {guidance[active].sections.map(([heading, body]) => (
              <div className="vsi-volunteer-guidance-section" key={heading}>
                <h3>{heading}</h3>
                <p>{body}</p>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
