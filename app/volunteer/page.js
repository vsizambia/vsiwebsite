import InnerPageLayout from "../components/InnerPageLayout";
import VolunteerApplicationPopup from "../components/VolunteerApplicationPopup";
import VolunteerGuidancePopups from "../components/VolunteerGuidancePopups";

export const metadata = {
  title: "Volunteer with VSI",
  description: "Join Visionary Students Initiative as a volunteer and contribute your time, skills and ideas to meaningful work across Zambia.",
  alternates: { canonical: "/volunteer" },
  openGraph: {
    title: "Volunteer with VSI | Visionary Students Initiative",
    description: "Join VSI as a volunteer and contribute to student leadership and community development.",
    url: "https://www.vsizambia.org/volunteer",
    images: [{ url: "/images/vsi volunteers charity work.jpg", alt: "VSI volunteers taking part in community service" }],
  },
};

const slides = [
  { src: "/images/cleaning programme1.jpg", alt: "VSI volunteers taking part in a community cleaning programme" },
  { src: "/images/vsi volunteers charity work.jpg", alt: "VSI volunteers supporting community members" },
  { src: "/images/vsi volunteers 2.jpg", alt: "VSI programme volunteers working together" },
  { src: "/images/vsi volunteers 4.jpg", alt: "VSI volunteers participating in community outreach" },
  { src: "/images/vsi volunteers 6.jpg", alt: "VSI volunteers contributing professional skills" },
  { src: "/images/vsi volunteers 7.jpg", alt: "VSI volunteers supporting an event" },
];

export default function Volunteer() {
  return (
    <InnerPageLayout slides={slides}>
      <h1>Volunteer<br />With VSI</h1>
      <div className="vsi-inner-statement-box vsi-volunteer-copy">
        <p><strong>GIVE YOUR TIME. GROW YOUR VOICE.</strong> Volunteering with Visionary Students Initiative is an opportunity to learn, serve, build practical skills and contribute to meaningful work with students, communities and partners across Zambia.</p>
        <p>VSI volunteers support programmes in education, environmental protection, mental health, civic leadership, community engagement, research, communications and other areas of national development.</p>
        <p><strong>WHO CAN APPLY?</strong> VSI volunteer opportunities are open to people who are at least <strong>18 years old</strong> and currently reside in the <strong>Republic of Zambia</strong>. This requirement applies regardless of nationality. Applicants must be able to serve responsibly, uphold VSI values and meet the requirements of the role.</p>
        <p><strong>YOUR CONTRIBUTION MATTERS.</strong> Whether you bring professional expertise, student leadership, community experience or a willingness to learn, we welcome eligible applicants who are ready to serve with integrity, respect and commitment.</p>
        <div className="vsi-volunteer-actions">
          <VolunteerApplicationPopup />
          <VolunteerGuidancePopups />
        </div>
      </div>
    </InnerPageLayout>
  );
}
