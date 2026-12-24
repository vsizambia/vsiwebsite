import InnerPageLayout from "../components/InnerPageLayout";
import PartnersDirectory from "../components/PartnersDirectory";
import "./partners.css";

export const metadata = {
  title: "Our Partners",
  description: "State and non-state institutions working with Visionary Students Initiative, the support they provide and the history of collaboration.",
  alternates: { canonical: "/partners" },
  openGraph: {
    title: "Our Partners | Visionary Students Initiative",
    description: "Explore VSI's institutional partnerships and collaborating organisations.",
    url: "https://www.vsizambia.org/partners",
    images: [{ url: "/images/vsi-parliament.jpg", alt: "VSI institutional engagement" }],
  },
};

export default function PartnersPage() {
  return (
    <InnerPageLayout fullWidth>
      <PartnersDirectory />
    </InnerPageLayout>
  );
}
