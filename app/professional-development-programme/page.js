import InnerPageLayout from "../components/InnerPageLayout";
import ProfessionalDevelopmentProgrammeChart from "../components/ProfessionalDevelopmentProgrammeChart";
import "./professional-development-programme.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "VSI Volunteer Professional Development Programme Chart",
  description: "Live public register of VSI volunteers with verified professional development course completions.",
  alternates: { canonical: "/professional-development-programme" },
  openGraph: {
    title: "VSI Volunteer Professional Development Programme Chart",
    description: "A live register of verified VSI volunteer professional development course completions.",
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
