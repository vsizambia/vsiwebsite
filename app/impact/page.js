import "./impact.css";
import InnerPageLayout from "../components/InnerPageLayout";
import ImpactProgrammeCards from "../components/ImpactProgrammeCards";

const programmeImpact = [
  { programme_key: "ovc-support", number: "01", title: "Community Service & Humanitarian Action", category: "COMMUNITY IMPACT", description: "Supporting vulnerable communities through community-led service, humanitarian assistance, donations and social support.", metrics: [] },
  { programme_key: "clean-green-healthy", number: "02", title: "Keep Zambia Clean, Green and Healthy", category: "COMMUNITY ACTION", description: "Advancing cleaner, greener and healthier communities through environmental action, education, waste management and restoration.", metrics: [] },
  { programme_key: "education-support", number: "03", title: "Education, Schools & Youth Development", category: "LEARNING & OPPORTUNITY", description: "Strengthening learners and young people through school outreach, mentorship, educational support and youth development.", metrics: [] },
  { programme_key: "policy-contribution", number: "04", title: "Policy Advocacy, Research & Governance", category: "POLICY & ADVOCACY", description: "Generating evidence and contributing to policy, research, governance and constructive institutional engagement.", metrics: [] },
  { programme_key: "civic-voter", number: "4", title: "Civic & Voter Education", category: "CIVIC LEADERSHIP", description: "Supporting informed, peaceful and non-partisan civic and voter participation through community education and democratic awareness.", metrics: [] },
  { programme_key: "youth-policy", number: "5", title: "Youth Policy Dialogue & Participation", category: "YOUTH VOICE", description: "Creating meaningful spaces for young people to contribute to policy dialogue, governance discussions and public decision-making.", metrics: [] },
  { programme_key: "community-health", number: "7", title: "Community Health & Wellbeing", category: "HEALTH & WELLBEING", description: "Improving community health and wellbeing through outreach, health education, prevention, referral and supportive services.", metrics: [] },
  { programme_key: "youth-skills", number: "8", title: "Youth Skills, Innovation & Economic Empowerment", category: "YOUTH DEVELOPMENT", description: "Equipping young people with practical skills, innovation, entrepreneurship and economic opportunities.", metrics: [] },
];

export const metadata = {
  title: "Impact & Evidence",
  description: "Explore VSI programme performance, community reach, partners and alignment with the UN Sustainable Development Goals and AU Agenda 2063.",
  alternates: { canonical: "/impact" },
};

export default function ImpactPage() {
  return (
    <InnerPageLayout fullWidth>
      <ImpactProgrammeCards initialProgrammes={programmeImpact} />
    </InnerPageLayout>
  );
}
