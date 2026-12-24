const partnershipRows = [
  { state: "Office of the President — Gender Division", nonState: "Zambia Youth Delivery Forum (ZYDF)", support: "To be confirmed", date: "To be confirmed" },
  { state: "Office of the Vice President", nonState: "Reach One Child Foundation", support: "To be confirmed", date: "To be confirmed" },
  { state: "Department of National Guidance and Religious Affairs", nonState: "International Association of Youth and Students for Peace (IAYSP-Zambia)", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Community Development and Social Services", nonState: "Zambia Tong Il Moo Do Federation", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Home Affairs and Internal Security", nonState: "United Nations Development Programme (UNDP)", support: "To be confirmed", date: "To be confirmed" },
  { state: "Drug Enforcement Commission (DEC)", nonState: "Other relevant United Nations agencies", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Health", nonState: "Media houses — Radio", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Finance and National Planning", nonState: "Media houses — Television", support: "To be confirmed", date: "To be confirmed" },
  { state: "Financial Intelligence Centre (FIC)", nonState: "Media houses — Print", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Local Government and Rural Development", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Education", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Labour and Social Security", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Culture and Arts", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Youth and Sports", nonState: "", support: "To be confirmed", date: "To be confirmed" },
  { state: "Ministry of Information and Media", nonState: "", support: "To be confirmed", date: "To be confirmed" },
];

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
      <section className="vsi-partners-carousel-section" aria-label="Partner logos">
        <div className="vsi-partners-carousel-heading">
          <h2>OUR PARTNER LOGOS</h2>
          <span>Institutional partners</span>
        </div>
        <div className="vsi-partners-logo-placeholder">
          Partner logos will be added to this carousel.
        </div>
      </section>
    </main>
  );
}
