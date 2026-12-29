import InnerPageLayout from "../components/InnerPageLayout";

export const metadata = {
  title: "What We Stand On",
  description: "The shared commitments and guiding principles of Visionary Students Initiative.",
  alternates: { canonical: "/discover" },
  openGraph: {
    title: "What We Stand On | Visionary Students Initiative",
    description: "The shared commitments and guiding principles of Visionary Students Initiative.",
    url: "https://www.vsizambia.org/discover",
    images: [{ url: "/images/vsi-inner-pages-backgound.jpg", alt: "VSI inner page background" }],
  },
};

const slides = [
  { src: "/images/vsi what we stand on 1.jpg", alt: "VSI members taking part in community action" },
  { src: "/images/vsi what we stand on 2.jpg", alt: "VSI members working together" },
  { src: "/images/vsi what we stand on 3.jpg", alt: "Young people participating in VSI activities" },
  { src: "/images/vsi what we stand on 7.jpg", alt: "VSI volunteers serving their community" },
  { src: "/images/vsi what we stand on policy.jpg", alt: "VSI policy and public participation" },
];

export default function DiscoverPage() {
  return (
    <InnerPageLayout slides={slides}>
      <h1>What We<br />Stand On</h1>
      <div className="vsi-inner-statement-box">
        <p><strong>WE ARE UNITED</strong> by a shared commitment to student leadership, democratic participation, social justice, and sustainable development.</p>
      <p>By recognising that students are vital partners in shaping public policy, advancing innovation, strengthening democratic governance, and contributing to national development, <strong>WE AFFIRM</strong> our collective responsibility to create an inclusive platform through which their voices, ideas, and leadership can meaningfully influence society.</p>
      <p><strong>WE ARE GUIDED</strong> by the Constitution of the Republic of Zambia, the principles of good governance, respect for human rights, the rule of law, accountability, integrity, and evidence-based decision-making.</p>
      <p>Through the VSI-established legal framework, <strong>WE SHALL ENSURE</strong> that the Organization remains non-profit, non-partisan, inclusive, and dedicated to serving the public interest.</p>
      </div>
      <div className="vsi-inner-statement-box">
        <h2>MEMBERSHIP</h2>
        <p>Membership of Visionary Students Initiative (VSI) is open to individuals who are at least <strong>18 years old</strong> and currently reside in the Republic of Zambia, as well as institutions that support VSI’s Vision, Mission, Core Values and Objects and are based or operating in Zambia.</p>
        <p>Membership is voluntary. Applicants must be committed to student leadership, civic participation, integrity, community service and sustainable national development. Meeting the age and residence requirements does not automatically guarantee admission; applications remain subject to VSI’s membership procedures.</p>
      </div>
    </InnerPageLayout>
  );
}
