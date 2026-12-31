import InnerPageLayout from "../components/InnerPageLayout";
import ProfessionalDevelopmentProgrammeChart from "../components/ProfessionalDevelopmentProgrammeChart";
import "./professional-development-programme.css";

export const metadata = {
  title: "VSI Volunteer Professional Development Programme Chart",
  description: "Explore VSI's structured volunteer professional development programme, course areas and development framework.",
  alternates: { canonical: "/professional-development-programme" },
  openGraph: {
    title: "VSI Volunteer Professional Development Programme Chart",
    description: "A structured learning framework for VSI volunteers.",
    url: "https://www.vsizambia.org/professional-development-programme",
    images: [{ url: "/images/vsi-inner-pages-backgound.jpg", alt: "VSI inner page background" }],
  },
};

export default function ProfessionalDevelopmentProgrammePage() {
  return (
    <InnerPageLayout fullWidth>
      <ProfessionalDevelopmentProgrammeChart />
    </InnerPageLayout>
  );
}
