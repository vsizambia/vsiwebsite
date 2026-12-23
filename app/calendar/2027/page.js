import InnerPageLayout from "../../components/InnerPageLayout";
import Calendar2027Client from "./Calendar2027Client";

export const metadata = {
  title: "VSI Activity Calendar-2027",
  description: "Explore VSI's approved public activities and programme schedule for 2027.",
  alternates: { canonical: "/calendar/2027" },
};

export default function Calendar2027Page() {
  return (
    <InnerPageLayout fullWidth>
      <Calendar2027Client />
    </InnerPageLayout>
  );
}
