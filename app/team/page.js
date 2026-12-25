import Image from "next/image";
import InnerPageLayout from "../components/InnerPageLayout";
import VolunteerStatistics from "./VolunteerStatistics";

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

function TeamDirectory() {
  return (
    <div className="vsi-team-directory" aria-label="VSI leadership and Secretariat">
      <article className="vsi-team-profile vsi-team-profile-founder">
        <Image src="/images/Mr. Matthews Lungu.jpg" alt="Mr. Matthews Lungu" width={220} height={150} priority />
        <div className="vsi-team-profile-copy">
          <span className="vsi-team-profile-role">Founder and Executive Director</span>
          <h2>Mr. Matthews Lungu</h2>
          <p className="vsi-team-profile-qualifications">IMPA, BSc. IT</p>
          <p className="vsi-team-profile-description">Provides strategic direction and institutional leadership, guiding VSI’s vision, partnerships and programmes in support of student leadership and sustainable national development.</p>
        </div>
      </article>
      <div className="vsi-team-directory-grid">
        <article className="vsi-team-profile">
          <Image src="/images/Hope Mukwinda.jpg" alt="Ms. Hope Mukwinda" width={220} height={150} />
          <div className="vsi-team-profile-copy">
            <span className="vsi-team-profile-role">Programmes Manager</span>
            <h3>Ms. Hope Mukwinda</h3>
            <p className="vsi-team-profile-description">Leads programme planning and coordination, supporting teams to translate VSI’s priorities into organised, community-focused activities.</p>
          </div>
        </article>
        <article className="vsi-team-profile">
          <Image src="/images/Felix Kangwa 2.jpeg" alt="Mr. Felix Kangwa" width={220} height={150} className="vsi-team-profile-felix-photo" />
          <div className="vsi-team-profile-copy">
            <span className="vsi-team-profile-role">Programmes Officer — Public Health</span>
            <h3>Mr. Felix Kangwa</h3>
            <p className="vsi-team-profile-description">Supports the design and delivery of public-health initiatives, helping connect health information and practical outreach with the communities VSI serves.</p>
          </div>
        </article>
        <article className="vsi-team-profile">
          <Image src="/images/Lisa Mutema.jpeg" alt="Ms. Lisa Mutema" width={220} height={150} />
          <div className="vsi-team-profile-copy">
            <span className="vsi-team-profile-role">Programmes Officer — Volunteer Coordinator</span>
            <h3>Ms. Lisa Mutema</h3>
            <p className="vsi-team-profile-description">Coordinates VSI’s volunteer network, supporting recruitment, engagement and the organisation of volunteer participation across programmes.</p>
          </div>
        </article>
        <article className="vsi-team-profile">
          <Image src="/images/Dr. Musonda Mwalula..jpg" alt="Dr. Musonda Mwalula" width={220} height={150} />
          <div className="vsi-team-profile-copy">
            <span className="vsi-team-profile-role">Programmes Officer — Public Health</span>
            <h3>Dr. Musonda Mwalula (MD)</h3>
            <p className="vsi-team-profile-description">Contributes medical and public-health expertise to VSI’s health-related initiatives, supporting evidence-informed programming and community health awareness.</p>
          </div>
        </article>
      </div>
    </div>
  );
}

export default function TeamPage() {
  return (
    <InnerPageLayout slideshowContent={<TeamDirectory />} bottomContent={<VolunteerStatistics />}>
      <div className="vsi-team-intro">
        <div className="vsi-team-intro-icon" aria-hidden="true">▥</div>
        <h1>Our Team</h1>
        <p>Meet the leadership and Secretariat responsible for guiding VSI’s programmes, coordinating volunteers and advancing our work with communities and partners.</p>
        <p>United by a shared commitment to student leadership and sustainable national development, our team turns the Initiative’s mission into practical action.</p>
      </div>
    </InnerPageLayout>
  );
}
