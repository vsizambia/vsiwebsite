import InnerPageLayout from "../components/InnerPageLayout";

export const metadata = {
  title: "Our Target Audience",
  description: "The students, young people, children, communities and institutional partners VSI works with across Zambia.",
  alternates: { canonical: "/target-audience" },
  openGraph: {
    title: "Our Target Audience | Visionary Students Initiative",
    description: "The students, young people, children, communities and institutional partners VSI works with across Zambia.",
    url: "https://www.vsizambia.org/target-audience",
    images: [{ url: "/images/vsi-inner-pages-backgound.jpg", alt: "VSI inner page background" }],
  },
};

const slides = [
  { src: "/images/vsi outreach.jpg", alt: "VSI outreach and engagement with communities" },
  { src: "/images/vsi outreach (1).jpg", alt: "VSI volunteers conducting community outreach" },
  { src: "/images/vsi outreach (2).jpg", alt: "VSI community engagement activity" },
  { src: "/images/vsi outreach (3).jpg", alt: "VSI outreach with young people" },
  { src: "/images/vsi mental health.jpg", alt: "VSI mental health awareness activity" },
  { src: "/images/Civic leadership.jpg", alt: "VSI civic leadership and participation" },
  { src: "/images/voter education.jpg", alt: "VSI voter education and civic engagement" },
  { src: "/images/vsi-parliament.jpg", alt: "VSI engagement with Parliament and public institutions" },
  { src: "/images/vsi-school-programme.jpg", alt: "VSI school based programme with students" },
  { src: "/images/vsi-community-dialogue.jpg", alt: "VSI community dialogue and participation" },
];

export default function TargetAudiencePage() {
  return (
    <InnerPageLayout slides={slides}>
      <h1>OUR<br />TARGET AUDIENCE</h1>
      <div className="vsi-inner-statement-box">
        <p>
          VSI works with <strong>students and young people</strong> as active
          partners in leadership, learning, civic participation and sustainable
          national development. We create opportunities for them to develop
          knowledge, practical skills, confidence and a commitment to public
          service.
        </p>
        <p>
          Our work also reaches <strong>children and vulnerable households</strong>{" "}
          through education support, mentorship, wellbeing initiatives and
          community based programmes that promote dignity, inclusion and
          opportunity.
        </p>
        <p>
          We engage <strong>communities, schools and learning institutions</strong>{" "}
          through outreach, dialogue, awareness raising and collaborative
          activities that respond to local needs and encourage meaningful
          participation.
        </p>
        <p>
          We work alongside <strong>government institutions, civil society
          organisations, development partners and other stakeholders</strong>{" "}
          to strengthen cooperation, promote responsible citizenship and
          contribute to Zambia’s development priorities.
        </p>
      </div>
    </InnerPageLayout>
  );
}
