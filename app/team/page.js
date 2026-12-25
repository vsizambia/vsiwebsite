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
    <div className="vsi-team-hierarchy-panel" aria-label="VSI organisational team structure">
      <p className="vsi-team-top-label">Visionary Students Initiative</p>
      <article className="vsi-team-founder">
        <span className="vsi-team-role">Founder and Executive Director</span>
        <Image className="vsi-team-founder-photo" src="/images/Mr. Matthews Lungu.jpg" alt="Mr. Matthews Lungu" width={150} height={150} priority />
        <h2>Mr. Matthews Lungu</h2>
        <p className="vsi-team-qualifications">IMPA, BSc. IT</p>
      </article>
      <div className="vsi-team-connector" aria-hidden="true" />
      <section className="vsi-team-secretariat" aria-labelledby="vsi-secretariat-heading">
        <h2 className="vsi-team-section-label" id="vsi-secretariat-heading">Secretariat</h2>
        <div className="vsi-team-people">
          <article className="vsi-team-person">
            <span className="vsi-team-role">Programmes Manager</span>
            <Image className="vsi-team-person-photo" src="/images/Hope Mukwinda.jpg" alt="Ms. Hope Mukwinda" width={100} height={100} />
            <h3>Ms. Hope Mukwinda</h3>
          </article>
          <article className="vsi-team-person">
            <span className="vsi-team-role">Programmes Officer — Public Health</span>
            <Image className="vsi-team-person-photo" src="/images/Felix Kangwa.jpg" alt="Mr. Felix Kangwa" width={100} height={100} />
            <h3>Mr. Felix Kangwa</h3>
          </article>
          <article className="vsi-team-person">
            <span className="vsi-team-role">Programmes Officer — Volunteer Coordinator</span>
            <Image className="vsi-team-person-photo" src="/images/Lisa Mutema.jpeg" alt="Ms. Lisa Mutema" width={100} height={100} />
            <h3>Ms. Lisa Mutema</h3>
          </article>
          <article className="vsi-team-person">
            <span className="vsi-team-role">Programmes Officer — Public Health</span>
            <Image className="vsi-team-person-photo" src="/images/Dr. Musonda Mwalula..jpg" alt="Dr. Musonda Mwalula" width={100} height={100} />
            <h3>Dr. Musonda Mwalula (MD)</h3>
          </article>
        </div>
      </section>
    </div>
  );
}

export default function TeamPage() {
  return (
    <InnerPageLayout slideshowContent={<TeamHierarchy />}>
      <div className="vsi-team-copy">
        <p className="kicker light">The people behind the work</p>
        <h1>Our<br />Team</h1>
        <div className="vsi-inner-statement-box">
          <p><strong>VISIONARY LEADERSHIP. COLLECTIVE ACTION.</strong></p>
          <p>VSI’s work is guided by its Founder and Executive Director and carried forward by a dedicated Secretariat responsible for programme coordination, public health initiatives and volunteer engagement.</p>
          <p>Our team works together to translate the Initiative’s mission into practical programmes, partnerships and community action across Zambia.</p>
        </div>
      </div>
    </InnerPageLayout>
  );
}
