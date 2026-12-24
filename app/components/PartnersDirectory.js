const stateActors = [
  "Office of the President — Gender Division",
  "Office of the Vice President",
  "Department of National Guidance and Religious Affairs",
  "Ministry of Community Development and Social Services",
  "Ministry of Home Affairs and Internal Security",
  "Drug Enforcement Commission (DEC)",
  "Ministry of Health",
  "Ministry of Finance and National Planning",
  "Financial Intelligence Centre (FIC)",
  "Ministry of Local Government and Rural Development",
  "Ministry of Education",
  "Ministry of Labour and Social Security",
  "Ministry of Culture and Arts",
  "Ministry of Youth and Sports",
  "Ministry of Information and Media",
];

const nonStateActors = [
  "Zambia Youth Delivery Forum (ZYDF)",
  "Reach One Child Foundation",
  "International Association of Youth and Students for Peace (IAYSP-Zambia)",
  "Zambia Tong Il Moo Do Federation",
  "United Nations Development Programme (UNDP)",
  "Other relevant United Nations agencies",
  "Media houses — Radio",
  "Media houses — Television",
  "Media houses — Print",
];

const partnerLogos = [
  { src: "/images/vsi%20partner%20grz.jpg", alt: "Government of the Republic of Zambia partner graphic" },
  { src: "/images/vsi%20partner%20iaysp.jpg", alt: "IAYSP Zambia partner graphic" },
  { src: "/images/vsi%20partner%20victalk.jpg", alt: "VIC Talk partner graphic" },
  { src: "/images/vsi%20partner%20zydf.jpg", alt: "Zambia Youth Delivery Forum partner graphic" },
];

function PartnerLogoTrack({ duplicate = false }) {
  return (
    <div className="vsi-partners-logo-track" aria-hidden={duplicate ? "true" : undefined}>
      {partnerLogos.map((logo) => (
        <div className="vsi-partners-logo-card" key={logo.src}>
          <img src={logo.src} alt={duplicate ? "" : logo.alt} style={{ display: "block", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "58px", objectFit: "contain", flex: "0 1 auto" }} />
        </div>
      ))}
    </div>
  );
}

function PartnerRows({ actors }) {
  return actors.map((name) => (
    <tr key={name}>
      <td>{name}</td>
      <td>To be confirmed</td>
      <td>To be confirmed</td>
    </tr>
  ));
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
                <th scope="col">Partner</th>
                <th scope="col">Type of Support</th>
                <th scope="col">Partnership Commencement Date</th>
              </tr>
            </thead>
            <tbody>
              <tr className="vsi-partners-group-row">
                <th colSpan={3} scope="colgroup">STATE ACTORS</th>
              </tr>
              <PartnerRows actors={stateActors} />
              <tr className="vsi-partners-group-row">
                <th colSpan={3} scope="colgroup">NON-STATE ACTORS</th>
              </tr>
              <PartnerRows actors={nonStateActors} />
            </tbody>
          </table>
        </div>
      </section>
      <section className="vsi-partners-carousel-section" aria-label="Partner logos">
        <div className="vsi-partners-carousel-heading">
          <h2>OUR PARTNER LOGOS</h2>
          <span>Institutional partners</span>
        </div>
        <div className="vsi-partners-logo-marquee">
          <div className="vsi-partners-logo-marquee-track">
            <PartnerLogoTrack />
            <PartnerLogoTrack duplicate />
          </div>
        </div>
      </section>
    </main>
  );
}
