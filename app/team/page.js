import Image from "next/image";
import InnerPageLayout from "../components/InnerPageLayout";

export const metadata = {
  title: "Our Team | Visionary Students Initiative",
  description: "Meet the leadership and Secretariat advancing the work of Visionary Students Initiative.",
  alternates: { canonical: "/team" },
  openGraph: {
    title: "Our Team | Visionary Students Initiative",
    description: "Meet the leadership and Secretariat advancing the work of Visionary Students Initiative.",
    url: "https://www.vsizambia.org/team",
    images: [{ url: "/images/vsi-inner-pages-backgound.jpg", alt: "Visionary Students Initiative" }],
  },
};

function TeamHierarchy() {
  return (
    <div className="vsi-team-page-layout">
      <h1 className="vsi-team-top-label">Visionary Students Initiative</h1>

      <article className="vsi-team-founder">
        <Image className="vsi-team-founder-photo" src="/images/Mr. Matthews Lungu.jpg" alt="Mr. Matthews Lungu" width={150} height={150} priority />
        <div className="vsi-team-card-copy">
          <span className="vsi-team-role">Founder and Executive Director</span>
          <h2>Mr. Matthews Lungu</h2>
          <p className="vsi-team-qualifications">IMPA, BSc. IT</p>
        </div>
      </article>

      <section className="vsi-team-secretariat" aria-labelledby="vsi-secretariat-heading">
        <h2 className="vsi-team-section-label" id="vsi-secretariat-heading">Secretariat</h2>
        <div className="vsi-team-people">
          <article className="vsi-team-person">
            <Image className="vsi-team-person-photo" src="/images/Hope Mukwinda.jpg" alt="Ms. Hope Mukwinda" width={100} height={100} />
            <div className="vsi-team-card-copy">
              <span className="vsi-team-role">Programmes Manager</span>
              <h3>Ms. Hope Mukwinda</h3>
            </div>
          </article>
          <article className="vsi-team-person">
            <Image className="vsi-team-person-photo" src="/images/Felix Kangwa.jpg" alt="Mr. Felix Kangwa" width={100} height={100} />
            <div className="vsi-team-card-copy">
              <span className="vsi-team-role">Programmes Officer — Public Health</span>
              <h3>Mr. Felix Kangwa</h3>
            </div>
          </article>
          <article className="vsi-team-person">
            <Image className="vsi-team-person-photo" src="/images/Lisa Mutema.jpeg" alt="Ms. Lisa Mutema" width={100} height={100} />
            <div className="vsi-team-card-copy">
              <span className="vsi-team-role">Programmes Officer — Volunteer Coordinator</span>
              <h3>Ms. Lisa Mutema</h3>
            </div>
          </article>
          <article className="vsi-team-person">
            <Image className="vsi-team-person-photo" src="/images/Dr. Musonda Mwalula..jpg" alt="Dr. Musonda Mwalula" width={100} height={100} />
            <div className="vsi-team-card-copy">
              <span className="vsi-team-role">Programmes Officer — Public Health</span>
              <h3>Dr. Musonda Mwalula (MD)</h3>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

export default function TeamPage() {
  return (
    <InnerPageLayout fullWidth>
      <TeamHierarchy />
    </InnerPageLayout>
  );
}
