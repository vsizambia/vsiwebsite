import InnerPageLayout from "../components/InnerPageLayout";

export const metadata = {
  title: "Our Programmes",
  description: "Explore the programmes through which Visionary Students Initiative advances student leadership, community wellbeing and sustainable national development.",
  alternates: { canonical: "/programmes" },
  openGraph: {
    title: "Our Programmes | Visionary Students Initiative",
    description: "Explore the programmes through which VSI turns its commitment to student leadership and sustainable national development into practical action.",
    url: "https://www.vsizambia.org/programmes",
    images: [{ url: "/images/vsi-inner-pages-backgound.jpg", alt: "VSI inner page background" }],
  },
};

const slides = [
  {
    src: "/images/charity programme.webp",
    alt: "VSI charity programme supporting children and communities",
  },
  {
    src: "/images/cleaning programme.jpg",
    alt: "VSI volunteers taking part in community service",
  },
  {
    src: "/images/vsi volunteers 1.jpg",
    alt: "VSI volunteers demonstrating youth volunteerism",
  },
  {
    src: "/images/vsi-parliament.jpg",
    alt: "VSI engagement with Parliament and public institutions",
  },
  {
    src: "/images/vsi-school-programme.jpg",
    alt: "VSI school-based programme with students",
  },
  {
    src: "/images/vsikzc (34).JPG",
    alt: "VSI Keep Zambia Clean, Green and Healthy community activity",
  },
];

export default function ProgrammesPage() {
  return (
    <InnerPageLayout slides={slides}>
      <h1>OUR<br />PROGRAMMES</h1>
      <div className="vsi-inner-statement-box">
        <p>
          Our programmes translate VSI’s commitment to student leadership and
          sustainable national development into practical action. Through
          initiatives in <strong>education and support for vulnerable children,
          environmental protection, mental health and suicide prevention,
          substance-use prevention, civic education and national values, and
          financial integrity</strong>, we work with students, young people,
          communities and institutional partners to promote wellbeing,
          responsible citizenship, inclusion and meaningful participation in
          Zambia’s development.
        </p>
      </div>
      <div className="vsi-programmes-actions">
        <a className="vsi-programmes-calendar-link" href="/calendar/2027">
          VIEW 2027 ACTIVITY CALENDAR
        </a>
        <a className="vsi-programmes-calendar-link" href="/elearning">
          ON-CAMPUS TRAINING PROGRAMME
        </a>
      </div>
    </InnerPageLayout>
  );
}
