const stateActors = [
  { name: "Office of the President — Gender Division", support: "Gender equality advocacy, gender mainstreaming, policy guidance and institutional linkages." },
  { name: "Office of the Vice President", support: "National coordination, community resilience and links to relevant government programmes." },
  { name: "Department of National Guidance and Religious Affairs", support: "National values and principles, civic responsibility, ethical leadership and public education." },
  { name: "Ministry of Community Development and Social Services", support: "OVC support, social protection referrals, community mobilisation and social-development guidance." },
  { name: "Ministry of Home Affairs and Internal Security", support: "Civic awareness, public safety education and links to relevant prevention and security initiatives." },
  { name: "Drug Enforcement Commission (DEC)", support: "Drug and substance-use prevention education, awareness campaigns and technical guidance." },
  { name: "Ministry of Health", support: "Health education, mental-health and suicide-prevention awareness, and technical guidance." },
  { name: "Ministry of Finance and National Planning", support: "Development-policy alignment, national planning perspectives and financial-literacy engagement." },
  { name: "Financial Intelligence Centre (FIC)", support: "Anti-money laundering and counter-terrorist financing awareness, financial integrity education and technical training." },
  { name: "Ministry of Local Government and Rural Development", support: "Local-authority engagement, community mobilisation and support for environmental and cleanliness initiatives." },
  { name: "Ministry of Education", support: "School access and coordination, learner engagement, educational guidance and school-based programme collaboration." },
  { name: "Ministry of Labour and Social Security", support: "Career guidance, employability awareness, labour-rights education and links to youth opportunities." },
  { name: "Ministry of Culture and Arts", support: "Cultural awareness, heritage education, creative expression and promotion of national identity." },
  { name: "Ministry of Youth and Sports", support: "Youth participation, leadership development, volunteer mobilisation and sports-based engagement." },
  { name: "Ministry of Information and Media", support: "Public communication, information dissemination, media engagement and awareness campaigns." },
];

const nonStateActors = [
  { name: "Zambia Youth Delivery Forum (ZYDF)", support: "Youth participation, policy dialogue, youth-led advocacy and collaborative programme delivery." },
  { name: "Reach One Child Foundation", support: "Child-focused outreach, OVC support, community referrals and collaboration on educational and welfare initiatives." },
  { name: "International Association of Youth and Students for Peace (IAYSP-Zambia)", support: "Youth leadership, peacebuilding, volunteer mobilisation and values-based community engagement." },
  { name: "Zambia Tong Il Moo Do Federation", support: "Youth engagement through sport, discipline, physical wellbeing and character development activities." },
  { name: "United Nations Development Programme (UNDP)", support: "Development expertise, capacity-building, policy dialogue and potential collaboration aligned with sustainable development." },
  { name: "Other relevant United Nations agencies", support: "Sector-specific technical expertise, capacity-building, programme coordination and development partnerships." },
  { name: "Media houses — Radio", support: "Radio interviews, public-service announcements, campaign coverage and community-level awareness." },
  { name: "Media houses — Television", support: "Television interviews, public-awareness features, campaign coverage and visibility for VSI initiatives." },
  { name: "Media houses — Print", support: "News coverage, interviews, feature articles and publication of public-awareness messages." },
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
  return actors.map(({ name, support }) => (
    <tr key={name}>
      <td>{name}</td>
      <td>{support}</td>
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
