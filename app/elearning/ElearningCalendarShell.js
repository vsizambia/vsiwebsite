import InnerPageLayout from "../components/InnerPageLayout";
import "./elearning-calendar.css";

export default function ElearningCalendarShell({ children }) {
  return <InnerPageLayout fullWidth><div className="vsi-elearning-calendar">{children}</div></InnerPageLayout>;
}
