const partnershipRows = [
  { state: "Government ministries, departments and agencies", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Financial Intelligence Centre", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Department of Registrar of NGOs", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "United States Embassy in Zambia", nonState: "", support: "Youth Growth Project support", date: "To be confirmed" },
  { state: "United Nations Volunteers (UNV) in Zambia", nonState: "", support: "Volunteerism and community service awareness", date: "To be confirmed" },
  { state: "", nonState: "Zambia Youth Delivery Forum (ZYDF)", support: "Community collaboration", date: "To be confirmed" },
  { state: "", nonState: "Civic Advisory Hub", support: "To be confirmed", date: "To be confirmed" },
  { state: "", nonState: "Wisteria Learning Advisory Limited", support: "To be confirmed", date: "To be confirmed" },
];

const partnerNames = [
  "Government Ministries & Agencies",
  "United States Embassy in Zambia",
  "United Nations Volunteers",
  "Financial Intelligence Centre",
  "Department of Registrar of NGOs",
  "Zambia Youth Delivery Forum",
  "Civic Advisory Hub",
  "Wisteria Learning Advisory",
];

function PartnerTrack({ duplicate = false }) {
  return (
    <div className="vsi-partners-track" aria-hidden={duplicate ? "true" : undefined}>
      {partnerNames.map((name, index) => (
        <div className="vsi-partner-tile" key={index}>
          <span className="vsi-partner-index">{String(index + 1).padStart(2, "0")}</span>
          <span>{name}</span>
        </div>
      ))}
    </div>
  );
}

export default function PartnersDirectory() {
  return (
    <main className="vsi-partners-workspace">
      <header className="vsi-partners-heading">
        <p className="vsi-partners-kicker">COLLABORATION & INSTITUTIONAL ENGAGEMENT</p>
        <h1>OUR PARTNERS</h1>
        <p className="vsi-partners-intro">
          We work with state and non-state actors to connect young people, institutions and communities with opportunities for learning, service and national development.
        </p>
      </header>
      <section className="vsi-partners-register" aria-labelledby="vsi-partners-register-title">
        <div className="vsi-partners-section-heading">
          <h2 id="vsi-partners-register-title">PARTNERSHIP REGISTER</h2>
          <span>Institutional collaboration</span>
        </div>
        <div className="vsi-partners-table-wrap">
          <table className="vsi-partners-table">
            <thead>
              <tr>
                <th scope="col">State Actors</th>
                <th scope="col">Non-State Actors</th>
                <th scope="col">Type of Support</th>
                <th scope="col">Partnership Commencement Date</th>
              </tr>
            </thead>
            <tbody>
              {partnershipRows.map((row, index) => (
                <tr key={index}>
                  <td>{row.state || "—"}</td>
                  <td>{row.nonState || "—"}</td>
                  <td>{row.support}</td>
                  <td>{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="vsi-partners-carousel-section" aria-label="Partner institutions">
        <div className="vsi-partners-carousel-heading">
          <h2>WORKING TOGETHER</h2>
          <span>Our institutional network</span>
        </div>
        <div className="vsi-partners-marquee">
          <div className="vsi-partners-marquee-track">
            <PartnerTrack />
            <PartnerTrack duplicate />
          </div>
        </div>
      </section>
    </main>
  );
}
